# GiftLink

[![License: Apache-2.0](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](LICENSE)
[![Release: v1.0.0](https://img.shields.io/badge/Release-v1.0.0-115e59.svg)](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/releases)
[![CI](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/actions/workflows/ci.yml/badge.svg)](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/actions/workflows/ci.yml)

Community household gift-sharing platform implemented with React 18, Express 5, MongoDB 8.2, and AFINN lexical sentiment analysis. Designed with auth-gated mutations, brute-force rate limiting, input schema enforcement, and automated headless UI verification across desktop and mobile viewports.

## 1. Problem & Hardest Engineering Challenge

Household reuse marketplaces frequently stall between casual browsing and trusted neighborhood exchanges because listings lack structured condition filtering and early prototypes omit basic identity guards. GiftLink solves this with a single catalogue supporting category, condition, age, and substring filtering alongside member registration, item commentary, and profile management.

The hardest technical challenge was hardening the reference service boundary while replacing retired build tooling without breaking compatibility across routes or workspace packages:

1. **Eliminating systemic auth and query defects:** Replaced plain email-header profile impersonation with verified `Authorization: Bearer` tokens (`1h` expiry), unified `401` login failure timing and messages, escaped `$regex` query strings, enforced MongoDB unique email indexing (`users.email`) with duplicate-key conflict handling, capped failed auth bursts (`10` requests per `15` minutes), enforced `8`-character minimum passwords, and gated `POST /api/gifts` behind auth and `express-validator` rules.
2. **Migrating legacy frontend tooling to Node 26:** Replaced unmaintained `react-scripts` bundling with Vite 5 and Vitest 2 using a targeted `.js` JSX transform so every route and module path renders with crisp asset sizing (`< 250 KB`) and zero runtime warnings.

## 2. Interface Previews

| Desktop Catalogue (`1440x900`) | Mobile Catalogue (`390x844`) |
|---|---|
| ![GiftLink desktop catalogue view at 1440x900 showing top navigation, simulated data disclosure badge, and household gift grid](docs/media/preview-desktop.webp) | ![GiftLink mobile catalogue view at 390x844 showing stacked hero actions and responsive card layout](docs/media/preview-mobile.webp) |

## 3. Five-Layer Architecture

```text
+-----------------------------------------------------------------------------+
| 1. Presentation Layer (giftlink-frontend)                                   |
|    public/home.html (landing) + React 18 SPA (/app, /app/search,            |
|    /app/product/:id, /app/login, /app/register, /app/profile)               |
+--------------------------------------+--------------------------------------+
                                       | HTTPS / REST JSON + Bearer JWT
                                       v
+-----------------------------------------------------------------------------+
| 2. API Routing & Guard Layer (giftlink-backend)                             |
|    Express 5 + CORS + JSON parser + requireAuth (JWT verify)                |
|    + express-rate-limit (MemoryStore) + express-validator chains            |
+--------------------------------------+--------------------------------------+
                                       | Route Dispatch
             +-------------------------+-------------------------+
             v                                                   v
+----------------------------------+             +----------------------------+
| 3. Domain & Search Handlers      |             | 4. Sentiment Worker        |
|    giftRoutes (GET/POST/comment) |             |    sentiment/index.js      |
|    searchRoutes (escaped $regex) |             |    natural AFINN polarity  |
|    authRoutes (bcrypt + JWT)     |             |    classifier endpoint     |
+----------------+-----------------+             +----------------------------+
                 | MongoDB Driver
                 v
+-----------------------------------------------------------------------------+
| 5. Persistence, Verification & CI Layer                                     |
|    MongoDB 8.2 (gifts + users collections, unique email index)              |
|    + 61 Vitest/Supertest tests + ESLint 10 flat config + GitHub Actions ci  |
+-----------------------------------------------------------------------------+
```

## 4. Architectural Decisions & Trade-offs

| Decision | Alternative Considered | Rationale | Trade-off |
|---|---|---|---|
| Vite 5 + Vitest 2 with explicit `.js` JSX transform | Retaining Create React App (`react-scripts`) | CRA dependencies conflict with Node 26; Vite builds in ~1.8s with strict JSX transforms and hot module reload | Requires custom esbuild JSX loader rule inside [`vite.config.js`](giftlink-frontend/vite.config.js) rather than renaming files to `.jsx` |
| `sessionStorage` token storage paired with `1h` JWT expiry ([`#12`](docs/security.md)) | `HttpOnly` + `SameSite` cookies | Works across distinct local dev ports without additional CSRF token middleware while limiting tab-session lifetime | Client scripts stay readable in browser memory; migrate to `HttpOnly` cookies plus CSRF protection before internet hosting |
| Unique MongoDB index on `users.email` ([`#18`](docs/security.md)) | Application-level find-before-insert lookup only | Prevents race-condition duplicate registrations under concurrent requests (`11000` conflict catch) | Adds a write-index constraint enforced on database initialization |
| In-process `express-rate-limit` (`MemoryStore`, `10` req / `15m`) ([`#17`](docs/security.md)) | Distributed Redis rate-limit store | Blocks credential stuffing and automated bursts in single-node deployments with zero extra infrastructure | Counters are local to each Node process and reset on server restart |
| Escaped `$regex` + explicit numeric coercion (`age_years`) | Direct string interpolation into `$regex` | Prevents unintended regex backtracking and runtime operators inside search queries | Supports literal substring matches instead of arbitrary user-supplied regular expressions |
| Auth-gated `POST /api/gifts` + field checks ([`#20`](docs/security.md)) | Open public creation from starter scaffold | Blocks anonymous spam and malformed gift payloads while keeping catalogue `GET` endpoints public | Contributors must register or sign in before submitting a listing |

## 5. Verification & Runtime Scope

| Check Area | Tooling | Result |
|---|---|---|
| Backend integration tests | Vitest 2 + Supertest (`giftlink-backend`) | `38 / 38` passed |
| Sentiment microservice tests | Vitest 2 (`sentiment`) | `7 / 7` passed |
| Frontend component & routing tests | Vitest 2 + React Testing Library (`giftlink-frontend`) | `16 / 16` passed |
| Total automated test suite | Root orchestration (`npm test`) | `61 / 61` passed (`100%`) |
| Static linting | ESLint 10 flat config (`npm run lint`) | `0` errors |
| Headless browser UI sweep | Playwright Desktop (`1440x900`) & Mobile (`390x844`) across `14` views | `0` console, horizontal-overflow, or broken-image errors |
| Seed fixtures & API surface | MongoDB `gifts.json` + Express router | `16` items, `9` API endpoints (`GET /`, `/api/gifts`, `/api/gifts/:id`, `POST /api/gifts`, `POST /api/gifts/:id/comments`, `GET /api/search`, `POST /api/auth/register`, `POST /api/auth/login`, `PUT /api/auth/update`) |

## 6. Quick-Start

Prerequisites: Node.js `26.x` and Docker with Compose enabled.

1. **Install workspace dependencies:**

   ```bash
   npm run bootstrap
   ```

2. **Generate local `.env` secrets:**

   ```bash
   npm run setup:env
   ```

3. **Start MongoDB 8.2 development and test containers:**

   ```bash
   docker compose --profile test up -d
   ```

4. **Run linting, all `61` tests, and the production frontend build:**

   ```bash
   npm run lint && npm test && npm run build
   ```

5. **Run the API and Vite development servers:**

   ```bash
   node giftlink-backend/app.js &
   npm --prefix giftlink-frontend run dev
   ```

   Open `http://localhost:5173/home.html` for the landing page or `http://localhost:5173/app` for the React catalogue.

## 7. Repository Structure

```text
.
├── .github/                  # Issue intake, PR template, and CI workflow (ci.yml)
│   ├── ISSUE_TEMPLATE/       # Fenced Gherkin user-story intake template
│   └── workflows/            # GitHub Actions CI pipeline against mongo:8.2.12
├── docs/                     # Learning notes, media previews, evidence manifest, security log
│   ├── evidence/             # Captured S1/S2 course evidence outputs and manifest
│   ├── learn/                # Architecture notes and C#/.NET comparisons
│   └── media/                # Compressed (<250 KB) desktop and mobile WebP previews
├── giftlink-backend/         # Express 5 REST API, JWT auth middleware, Vitest integration tests
│   ├── middleware/           # Bearer JWT verification guard
│   ├── models/               # MongoDB connection pool and unique email index setup
│   ├── routes/               # giftRoutes, searchRoutes, and authRoutes
│   ├── test/                 # Supertest suite against isolated MongoDB test instance
│   └── util/import-mongo/    # Sample 16-item catalogue seed importer
├── giftlink-frontend/        # React 18 SPA bundled with Vite 5 and Vitest 2
│   ├── public/               # Compressed static assets, landing shell, and lab colophon
│   └── src/                  # Components, AuthContext, tests, and config
├── scripts/                  # Node version guard and automated .env generator
├── sentiment/                # Express microservice wrapping natural AFINN sentiment scoring
├── CHANGELOG.md              # SemVer release ledger (v0.1.0 -> v1.0.0)
├── LICENSE                   # Apache License 2.0
├── compose.yaml              # MongoDB 8.2.12 dev (:27017) and test (:27018) profiles
├── eslint.config.js          # Root ESLint flat configuration for API, worker, and React JSX
└── package.json              # Root orchestration scripts (bootstrap, setup:env, lint, test, build)
```

## 8. Simulated Data Disclosure & Known Limits

> **HOSTED LAB CAPSTONE · SIMULATED DATA**
> All `16` catalogue items, images, timestamps, and member profiles loaded by default are synthetic demonstration fixtures. Do not store real personal contact details or production credentials in local demonstration runs.

Known limits tracked on the backlog:

- **Token storage ([`#12`](docs/security.md)):** Browser JWTs live in `sessionStorage` for cross-port local ergonomics; swap to `HttpOnly` + `SameSite` cookies before production hosting.
- **Process-local rate limits ([`#17`](docs/security.md)):** `express-rate-limit` uses in-memory storage; replace with Redis if running multiple backend replicas.
- **Container deployment ([`#10`](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/issues/10), [`#11`](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/issues/11)):** Kubernetes/OpenShift manifests remain deferred in `icebox` (`npm run build` produces the static `dist/` bundle alongside Docker Compose MongoDB).
- **Email delivery:** Password reset and email verification flows are out of scope for this local capstone release.

## 9. Ownership, Links & License

Maintained by **Juan Diego Saire, AI Product & Experience Engineer**, within **JD·SAIRE AI LAB** (an independent product lab). Built independently to deliver architecture hardening, React storefront engineering, and automated test coverage on top of the starter scaffold.

- Portfolio: [jdsaire.com](https://jdsaire.com)
- Lab Index: [jdsaire.com/about/#lab](https://jdsaire.com/about/#lab)

Licensed under the Apache License, Version 2.0. Original starter scaffold Copyright IBM Corp.; architecture extensions, hardening, and UI Copyright 2026 Juan Diego Saire.
