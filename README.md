# KRISHI FUND (কৃষি ফান্ড)

KRISHI FUND is a Bangladeshi AgriTech investment marketplace and Bangladesh-focused agricultural knowledge and farming advisory web application built with semantic **HTML5**, modular **CSS3**, and **Vanilla JavaScript (ES Modules)** with **Chart.js** and **Lucide** icons.

> **Demo & Official-Source Disclaimer:** All investment projects, funding figures, farm monitoring records, and analytics series are fictional demonstration datasets. The investment return calculator and yield estimator provide illustrative estimates only and never guarantee profits or harvests. Agricultural knowledge guides and advisory tools attribute public Bangladeshi agricultural sources (**DAE, BARC, FRG-2024, Crop Zoning Portal, Horticulture Wing DAE, AIS**) strictly for informational guidance—for final field decisions, always consult your local Upazila Agriculture Office or Sub-Assistant Agriculture Officer (SAAO).

---

## Implemented Modules & Capabilities

1. **Homepage & Responsive Design System**: Sticky navigation bar with mobile drawer and scroll-spy, hero showcase, KPI summary strip, step-by-step platform workflow, key pillars, farmer/investor stories, keyboard-accessible FAQ accordion, consultation form, and back-to-top navigation across `360px` to desktop viewports.
2. **12-Category Agricultural Marketplace**: 12 dedicated Bangladesh farming category cards with unique imagery, Lucide icons, crop scopes, and live category statistics (`ধান চাষ`, `সবজি চাষ`, `ফল চাষ`, `মৎস্য চাষ`, `গবাদিপশু পালন`, `পোল্ট্রি ফার্ম`, `ছাগল পালন`, `আধুনিক কৃষি`, `শস্য চাষ`, `মসলা চাষ`, `মধু উৎপাদন`, `ফুল চাষ`) linked to **15 Bangladesh demo projects** with live Bengali/English search, category tabs, status filtering, sorting (progress, duration, land area), empty states, and detailed project modals.
3. **কৃষি জ্ঞানভাণ্ডার (Bangladesh Agriculture Knowledge Center)**: 31 complete Bengali-first guides (25 crops including rice, wheat, maize, potato, jute, mustard, pulses, onion, garlic, chili, turmeric, ginger, tomato, brinjal, cauliflower, cabbage, gourd, cucumber, mango, litchi, guava, banana, papaya, watermelon, and other horticulture + 6 allied sectors: fisheries, dairy, poultry, goat, beekeeping, modern agri). Each guide renders structured cultivation fields, a visual farming timeline, linked safe-IPM disease/pest records, practical farming tips, and attribution links to **6 official Bangladeshi sources**.
4. **Location Advisory & 7 Agricultural Tools Workbench**:
   - **Location-Based Crop Advisory**: 12 Bangladesh districts + dynamic upazilas displaying Agro-Ecological Zones (AEZ), soil summary, regional notes, provenance status, and clickable crop guides.
   - **7 Interactive Tools**: Guarded **BARC FRG-2024 Fertilizer Recommendation Calculator** (strictly returns `UNVERIFIED_COMBINATION` without fabricating dosages when an offline combination is unlisted), Seed Rate Calculator, Bangladesh Land Area Converter (Decimal/Katha/Bigha/Acre/Hectare), Crop Irrigation Guide, Crop Duration & Harvest Window Calculator, Farming Cost Ledger, and Illustrative Yield Estimator.
5. **Investment Return Calculator & Farm Tracking**: BDT return simulator (Bengali/English digits, presets, slider, explicit non-guarantee disclaimers) + 4-stage farm lifecycle monitoring (`Growing`, `Maintenance`, `Harvesting`, `Completed`) with chronological logs and detail modals.
6. **Synchronized Analytics Dashboard & Client-Side Admin Workbench**: 4 Chart.js visualizations synchronized 1-to-1 with KPI cards, plus a browser-local Admin Content Management Workbench (`localStorage` CRUD, provenance badges, JSON export, and reset overrides).
7. **Live Weather & Official Agricultural Alerts (`লাইভ কৃষি আবহাওয়া ও সতর্কতা কেন্দ্র`)**:
   - **Real Open-Meteo Forecast & Geocoding**: Live current conditions, surface soil telemetry (`0 cm` temperature and `0–1 cm` moisture with `"তথ্য প্রাপ্য নয়"` whenever missing), 24-hour hourly forecast, and 7-day daily forecast for all 12 Bangladesh districts/upazilas, opt-in browser GPS, and Bangladesh location search.
   - **Data Integrity & Freshness**: Tracks source, coordinates, observation time, last successful update time, and 30-minute freshness TTL. Offline fallback strictly tags cached weather as `পুরানো ক্যাশ (Stale)` and displays `"তথ্য উপলব্ধ নয়"` when no cache exists—zero fabricated weather.
   - **Strict Official Alerts Separation**: Keeps verified BMD (`bmd.gov.bd`, `cap.bmd.gov.bd`) and BAMIS (`bamis.gov.bd`) warnings cleanly separated from automated crop weather advisories (`isOfficial: false`). Because BMD and BAMIS do not expose CORS-enabled public JSON feeds for browser-only static apps, default GitHub Pages builds display transparent official portal links unless an authorized backend relay sets `VITE_OFFICIAL_ALERTS_FEED_URL`.

---

## Project Structure

```text
.
├── .github/
│   └── workflows/
│       └── deploy.yml            # GitHub Actions workflow for testing & deploying dist/ to GitHub Pages
├── assets/
│   └── favicon.svg               # SVG brand emblem & favicon
├── css/
│   ├── style.css                 # Design tokens, typography, layout, marketplace, knowledge & advisory styles
│   └── responsive.css            # Responsive breakpoints for 360px, 390px, 768px, 960px & 1024px+
├── js/
│   ├── main.js                   # Application bootstrapper & cross-module orchestration
│   ├── config.js                 # Brand constants, statuses & storage keys
│   ├── icons.js                  # Tree-shaken Lucide icon helper
│   ├── categories.js             # 12 farming categories & live category statistics engine
│   ├── loader.js                 # Initial loading shell controller (?autostart=1 supported)
│   ├── navigation.js             # Sticky header, mobile drawer, scroll-spy & back-to-top
│   ├── state.js                  # Reactive state store & localStorage persistence
│   ├── projects.js               # 15 farming projects across 12 categories & query/sort helpers
│   ├── calculator.js             # Illustrative return plans, bounds & calculation helpers
│   ├── farms.js                  # 6 farm monitoring records, timelines & filter helpers
│   ├── analytics.js              # Synchronized KPI & Chart.js dataset builders
│   ├── charts.js                 # Chart.js controller & responsive lifecycle bindings
│   ├── sources.js                # 6 official Bangladesh agricultural sources & provenance badges
│   ├── knowledge.js              # 31 knowledge guides, safe-IPM diseases/pests & farming tips
│   ├── advisory.js               # 12 districts AEZ advisory, BD coordinates & guarded BARC FRG-2024 engine
│   ├── tools.js                  # Seed rate, land converter, irrigation, duration, cost & yield tools
│   ├── weather.js                # Live Open-Meteo forecast/geocoding, freshness & non-official crop advisories
│   ├── weather-alerts.js         # Strict BMD/BAMIS alert verifier, dedup ledger, browser notifications & push readiness
│   ├── admin.js                  # Client-side admin catalog override & JSON merge layer
│   ├── validation.js             # Bengali digit conversion, BDT formatting & form validators
│   ├── api.js                    # Client-side demo submission persistence layer
│   ├── ui.js                     # Categories, marketplace, calculator, farm tracking & core modals
│   ├── knowledge-ui.js           # কৃষি জ্ঞানভাণ্ডার cards, 19-field reader modal, IPM & sources controller
│   ├── advisory-ui.js            # Location advisory & 7-tab agricultural tools UI controller
│   ├── weather-ui.js             # Live Weather, Official Alerts, GPS, Search & Refresh UI controller
│   └── admin-ui.js               # Client-side Admin Workbench UI controller
├── src/
│   └── assets/
│       └── images/               # Curated agricultural category & project photographs
├── tests/
│   ├── validation.test.js        # Unit tests for formatters, forms, marketplace, calculator, farms & analytics
│   ├── knowledge-advisory.test.js # Unit tests for 12 categories, 31 guides, official sources & 7 agri tools
│   └── weather.test.js           # Unit tests for live weather integrity, geocoding & BMD/BAMIS alert verification
├── .env.example                  # Documented optional public relay & server-only Web Push environment vars
├── index.html                    # Semantic HTML5 application shell
├── package.json                  # Scripts (dev, build, preview, lint, test), Chart.js & Lucide dependencies
└── vite.config.ts                # Relative base ('./') build & static asset copy plugin
```

---

## Local Setup & Development

### Prerequisites

- **Node.js 20+** and **npm**

### 1. Install Dependencies

```bash
npm install
```

### 2. Run Development Server

```bash
npm run dev
```

Open `http://localhost:3000` in your browser. Append `?autostart=1` to skip the initial loading overlay during development.

### 3. Run Unit Tests, Typecheck & Build

```bash
# Run all unit tests (validation, marketplace, calculator, analytics, knowledge center, BARC guardrails & tools)
npm test

# Run TypeScript check on workspace
npm run lint

# Build production static bundle into dist/
npm run build

# Preview production dist/ bundle locally
npm run preview
```

---

## Deploying to GitHub Pages

Because `js/charts.js` and `js/icons.js` import `chart.js/auto` and `lucide` as bundled npm modules, deploy the **built `dist/` output** rather than unbuilt root files. `vite.config.ts` uses `base: './'` and relative `./src/assets/images/...` paths so the built site works cleanly on both custom domains and repository subpaths (`https://<username>.github.io/<repo>/`).

### Option A: Automated Deployment with GitHub Actions (Recommended)

1. Push this repository to GitHub with `main` as your default branch.
2. Open **Settings → Pages** in your GitHub repository.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. Every push to `main` (or manual dispatch from the **Actions** tab) runs `.github/workflows/deploy.yml`, which executes `npm ci`, `npm test`, `npm run build`, and deploys `./dist`.

### Option B: Manual Static Deployment

```bash
npm install
npm run build
```

Upload the entire contents of the generated `dist/` directory to your `gh-pages` branch or static hosting provider.

---

## Live Weather, BMD/BAMIS Feed Limitations & Optional Backend Push Architecture

1. **Open-Meteo Weather & Geocoding (Live on GitHub Pages)**: Both `api.open-meteo.com` and `geocoding-api.open-meteo.com` support CORS (`Access-Control-Allow-Origin: *`) with zero API keys, allowing static GitHub Pages deployments to fetch genuine forecasts directly.
2. **BMD & BAMIS Official Warnings**: Direct endpoints on `www.bmd.gov.bd`, `cap.bmd.gov.bd`, and `www.bamis.gov.bd` currently serve HTML/XML without permissive browser CORS headers. On static GitHub Pages, KRISHI FUND avoids undocumented client scraping and displays verified official BMD/BAMIS portal links.
3. **Connecting a Server Relay & Closed-Tab Web Push (Future Upgrade)**:
   - Configure a backend worker/proxy that polls official CAP/RSS/authorized feeds server-side and exposes a CORS-safe HTTPS JSON feed matching `verifyOfficialAlert()`'s schema (`VITE_OFFICIAL_ALERTS_FEED_URL`).
   - For closed-tab Web Push notifications, add a Service Worker push listener paired with a Node/Express backend using VAPID keys (`VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` kept server-only) and expose `VITE_WEB_PUSH_PUBLIC_KEY` + `VITE_PUSH_SUBSCRIBE_URL`. Refer to `.env.example`.
