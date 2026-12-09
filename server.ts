import dotenv from 'dotenv';
dotenv.config();
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import express, { type NextFunction, type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import { loadServerConfig } from './server/config.ts';
import { createStorageAdapter } from './server/db/index.ts';
import { createBackendApp } from './server/app.ts';
import { OfficialAlertPoller } from './server/services/poller.ts';

export const ALLOWED_MPA_PATHS = new Set<string>([
  '/',
  '/index.html',
  '/weather.html',
  '/alerts.html',
  '/ai-chat.html',
  '/market.html',
  '/calculator.html',
  '/knowledge.html',
  '/profile.html',
  '/login.html',
]);

function hasTraversalSegment(rawPath: string): boolean {
  const pathOnly = String(rawPath || '').split('?')[0].split('#')[0];
  let decoded = pathOnly;
  try {
    decoded = decodeURIComponent(pathOnly);
  } catch {
    return true;
  }
  return (
    pathOnly.includes('..') ||
    decoded.includes('..') ||
    pathOnly.includes('\\') ||
    decoded.includes('\\')
  );
}

export function resolveMpaPageFile(rawUrl: string): string | null {
  if (hasTraversalSegment(rawUrl)) {
    return null;
  }
  let pathname: string;
  try {
    pathname = new URL(rawUrl || '/', 'http://localhost').pathname;
  } catch {
    return null;
  }
  if (pathname.includes('..') || !ALLOWED_MPA_PATHS.has(pathname)) {
    return null;
  }
  return pathname === '/' ? 'index.html' : pathname.slice(1);
}

export function resolveExtensionlessRedirect(rawUrl: string, rootDir: string): string | null {
  if (hasTraversalSegment(rawUrl)) {
    return null;
  }
  let parsed: URL;
  try {
    parsed = new URL(rawUrl || '/', 'http://localhost');
  } catch {
    return null;
  }
  const pathname = parsed.pathname;
  if (pathname === '/' || path.posix.extname(pathname)) {
    return null;
  }
  const trimmed = pathname.replace(/\/+$/, '');
  if (!trimmed) return null;
  const candidateHtml = `${trimmed}.html`;
  if (!ALLOWED_MPA_PATHS.has(candidateHtml)) {
    return null;
  }
  // Only redirect if there is not already a regular file matching the extensionless path
  const safeRel = trimmed.replace(/^\/+/, '');
  const diskCandidate = path.resolve(rootDir, safeRel);
  const rootPrefix = path.resolve(rootDir) + path.sep;
  if (diskCandidate.startsWith(rootPrefix) && fs.existsSync(diskCandidate)) {
    try {
      if (fs.statSync(diskCandidate).isFile()) {
        return null;
      }
    } catch {
      // Ignore stat error and continue with redirect
    }
  }
  return `${candidateHtml}${parsed.search}`;
}

export function createMpaGuardMiddleware(rootDir: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (req.originalUrl.startsWith('/api')) {
      return next();
    }
    if (hasTraversalSegment(req.originalUrl)) {
      res.status(404).type('text/plain').send('Not Found');
      return;
    }
    if (req.method === 'GET' || req.method === 'HEAD') {
      const redirectUrl = resolveExtensionlessRedirect(req.originalUrl, rootDir);
      if (redirectUrl) {
        res.redirect(301, redirectUrl);
        return;
      }
    }
    next();
  };
}

export async function createServerApp(options: { startPoller?: boolean } = {}) {
  const config = loadServerConfig(process.env, process.cwd());
  const storage = createStorageAdapter(config);
  const poller = new OfficialAlertPoller({ storage, config });
  const app = createBackendApp({
    storage,
    config,
    getPollerStatus: () => poller.getStatus(),
  });

  app.use(createMpaGuardMiddleware(config.rootDir));

  if (config.nodeEnv !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);

    // Pinned to Express 4.x in package.json so '*' wildcard routing remains valid.
    app.get('*', async (req, res, next) => {
      if (req.originalUrl.startsWith('/api')) {
        return next();
      }
      if (hasTraversalSegment(req.originalUrl)) {
        res.status(404).type('text/plain').send('Not Found');
        return;
      }
      try {
        const pathname = new URL(req.originalUrl, 'http://localhost').pathname;
        const pageFile = resolveMpaPageFile(pathname);
        if (!pageFile) {
          res.status(404).type('text/plain').send('Not Found');
          return;
        }
        const pagePath = path.resolve(config.rootDir, pageFile);
        const template = await fs.promises.readFile(pagePath, 'utf-8');
        const html = await vite.transformIndexHtml(req.originalUrl, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
      } catch (err) {
        if (err instanceof Error) {
          vite.ssrFixStacktrace(err);
        }
        next(err);
      }
    });
  } else {
    const distDir = path.resolve(config.rootDir, 'dist');
    const staticRoot = fs.existsSync(distDir) ? distDir : config.rootDir;
    app.use(express.static(staticRoot));
    // Pinned to Express 4.x in package.json so '*' wildcard routing remains valid.
    app.get('*', (req, res, next) => {
      if (req.originalUrl.startsWith('/api')) {
        return next();
      }
      if (hasTraversalSegment(req.originalUrl)) {
        res.status(404).type('text/plain').send('Not Found');
        return;
      }
      const pathname = new URL(req.originalUrl, 'http://localhost').pathname;
      const pageFile = resolveMpaPageFile(pathname);
      if (!pageFile) {
        res.status(404).type('text/plain').send('Not Found');
        return;
      }
      const candidate = path.join(staticRoot, pageFile);
      if (!fs.existsSync(candidate)) {
        res.status(404).type('text/plain').send('Not Found');
        return;
      }
      res.sendFile(candidate);
    });
  }

  if (options.startPoller) {
    poller.start();
  }

  return { app, config, storage, poller };
}

export async function startServer() {
  const { app, config, storage, poller } = await createServerApp({ startPoller: true });

  const server = app.listen(config.port, '0.0.0.0', () => {
    console.log(
      `[KRISHI FUND] Server running on http://0.0.0.0:${config.port} (mode=${config.nodeEnv}, db=${storage.driver}, poller=${poller.getStatus().state})`
    );
  });

  const shutdown = () => {
    poller.stop();
    server.close(() => {
      storage.close();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

let serverlessAppPromise: Promise<express.Express> | null = null;

export default async function handler(req: Request, res: Response) {
  if (!serverlessAppPromise) {
    serverlessAppPromise = createServerApp({ startPoller: false }).then(({ app }) => app);
  }
  const app = await serverlessAppPromise;
  return app(req, res);
}

const isDirectRun =
  typeof process !== 'undefined' &&
  Array.isArray(process.argv) &&
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  startServer().catch((err) => {
    console.error('[KRISHI FUND] Failed to start server:', err instanceof Error ? err.message : err);
    process.exit(1);
  });
}
