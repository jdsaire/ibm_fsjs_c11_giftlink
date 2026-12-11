# GiftLink: Household Gift-Sharing Platform

[![Status](https://img.shields.io/badge/stage-S1_Backend_Complete_(v0.1.0)_·_S2_Frontend_In_Progress-1D76DB.svg)](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/releases/tag/v0.1.0)
[![Release](https://img.shields.io/badge/release-v0.1.0-742c8a.svg)](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/releases/tag/v0.1.0)
[![License](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](LICENSE)
[![CI](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/actions/workflows/ci.yml/badge.svg)](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/actions/workflows/ci.yml)

**Author:** Juan Diego Saire, AI Product & Experience Engineer ([JD·SAIRE AI LAB](https://jdsaire.com), an independent product lab)  
**Repository Governance:** [`.github/INDEX.md`](.github/INDEX.md) · [`CHANGELOG.md`](CHANGELOG.md) · [`docs/security.md`](docs/security.md)

> **HOSTED LAB CAPSTONE · S1 Backend Complete (`v0.1.0`) · S2 Frontend In Progress:** The Node.js 26 / Express 5 REST API, MongoDB 8.2.12 seed pipeline, JWT Bearer authentication, and AFINN lexicon sentiment service are implemented and covered by 34 automated `node --test` checks. The React 18 frontend in [`giftlink-frontend/`](giftlink-frontend/) remains at the course starter skeleton pending Stage S2 implementation.

---

## 1. Problem Statement & Core Technical Challenge

Households routinely discard usable furniture, lighting, and home goods because listing or coordinating free second-hand handoffs takes more friction than buying new. GiftLink connects givers and recipients through a searchable gift catalog, account management, and a lightweight comment-sentiment scoring service.

**Single biggest technical challenge:** Hardening the starter API's authentication and search paths on a modern Node.js 26 + Express 5 runtime without breaking the graded route contract. The upstream course specification passed a plain `email` header on profile updates (allowing any caller to rename any account), returned distinct `404` errors on login failures (exposing registered emails), issued non-expiring JWTs, and interpolated raw query strings directly into MongoDB `$regex` filters. Stage S1 resolves these flaws using `1h` Bearer JWT middleware (`requireAuth`), constant-time `401` login checks, `express-validator` chains, regex metacharacter escaping, and a shared `MongoClient` promise pool verified against an isolated MongoDB 8.2.12 test container.

---

## 2. System Architecture (5 Functional Layers)

```text
+-----------------------------------------------------------------------------+
| 1. Client Storefront Layer (giftlink-frontend/, Stage S2 In Progress)       |
|    React 18 course starter skeleton (12 src/ files, 16 product images)      |
+--------------------------------------+--------------------------------------+
                                       | HTTP / JSON (REST)
                                       v
+-----------------------------------------------------------------------------+
| 2. API & Auth Layer (giftlink-backend/, Port 3060)                          |
|    Express 5 + cors + pino-http + express-validator                         |
|    Routes: /api/gifts, /api/search, /api/auth (Bearer JWT 1h, bcryptjs 10x) |
+-------------------+----------------------------------+----------------------+
                    |                                  | HTTP POST /sentiment
                    | MongoClient singleton            v
                    |                    +------------------------------------+
                    |                    | 3. Sentiment Service (Port 3000)   |
                    |                    |    sentiment/index.js · natural      |
                    |                    |    PorterStemmer + AFINN word list   |
                    |                    +------------------------------------+
                    v
+-----------------------------------------------------------------------------+
| 4. Persistence & Seed Layer (compose.yaml · MongoDB 8.2.12)                 |
|    giftdb database (gifts, users) on port 27017 · 16-gift idempotent seed    |
|    Isolated tmpfs test database on port 27018 (profile: test)               |
+-----------------------------------------------------------------------------+
| 5. Quality, Documentation & CI Layer                                        |
|    scripts/check-node.mjs (Node 26 guard) · ESLint flat config              |
|    34 node --test + supertest checks · .github/workflows/ci.yml (job: ci)   |
+-----------------------------------------------------------------------------+
```

---

## 3. Architecture Decisions & Trade-Offs

| Decision | Alternative Considered | Rationale | Trade-Off |
|---|---|---|---|
| **Verify `PUT /api/auth/update` via `1h` `Authorization: Bearer` JWT (`requireAuth`)** | Trust the plain `email` header from the course template | Prevents horizontal privilege escalation where any request could rename another user | Requires the Stage S2 frontend to send `Bearer` tokens and handle `401` expiry |
| **Uniform `401 Invalid email or password` + placeholder `bcrypt.compare`** | Return separate `404 User not found` and `404 Wrong password` responses | Eliminates account-enumeration side channels across email lookup and timing | Adds one bcrypt comparison (`~100 ms`) on unknown-email login attempts |
| **Escape regex metacharacters and reject non-numeric `age_years` (`400`)** | Pass `req.query.name` directly into MongoDB `$regex` | Prevents malformed regex syntax errors (`500`) and silent `NaN` filter bypasses | Disallows caller-supplied regex operators in search terms |
| **Singleton `dbPromise` `MongoClient` pool (`models/db.js`)** | Open and close a `MongoClient` per HTTP request | Reuses one connection pool across concurrent routes and avoids handshake overhead | Holds an open client pool until process exit or explicit `closeDatabase()` |
| **Test against throwaway `tmpfs` MongoDB 8.2.12 (`port 27018`) with `node:test`** | Mock the MongoDB driver in unit tests | Exercises real BSON queries, `ObjectId` parsing, and bcrypt persistence end-to-end | Running backend tests requires Docker or a reachable MongoDB test instance |

---

## 4. Quantified Scope, Testing & Repository Structure

All counts below are verified directly against disk and CLI execution (`npm run lint`, `npm test` on Node.js 26):

* **Automated Verification (`34` passing `node --test` entries + `0` ESLint errors):**
  * [`giftlink-backend/test/`](giftlink-backend/test/): `27` `node --test` pass entries (`26` `it()` assertions across `6` `describe` suites + `helpers.js` setup):
    * `14` assertions in [`auth.test.js`](giftlink-backend/test/auth.test.js): registration, `1h` JWT claims, bcryptjs `$2*` salt storage, duplicate-email `400`, field-level validation `400`, uniform `401` login anti-enumeration, Bearer `PUT /api/auth/update`, forged/expired token rejection, and missing-user `404`.
    * `5` assertions in [`gifts.test.js`](giftlink-backend/test/gifts.test.js): `GET /api/gifts` (`16` seeded items), `GET /api/gifts/424`, missing-id `404`, `POST /api/gifts` (`201`), and `GET /` server banner.
    * `7` assertions in [`search.test.js`](giftlink-backend/test/search.test.js): multi-filter query (`category=Office`, `condition=Older`, `age_years=6`), blank-name pass-through, case-insensitive partial match, category filter, `age_years` maximum bound, non-numeric `400`, and literal regex character search.
  * [`sentiment/test/sentiment.test.js`](sentiment/test/sentiment.test.js): `7` assertions covering positive (`> 0.33`), neutral (`0` to `0.33`), negative (`< 0`), URL query parameter fallback, missing/blank `400` responses, and `labelFor()` boundary thresholds.
* **Backend & Seed Scope (`giftlink-backend/`):** `7` API routes across `3` Express routers (`/api/gifts`, `/api/search`, `/api/auth`) plus `GET /`, `1` JWT `requireAuth` middleware, `1` singleton `MongoClient` connector (`giftdb`), and `16` seeded household gift documents in [`gifts.json`](giftlink-backend/util/import-mongo/gifts.json).
* **Documentation & Governance (`docs/` & `.github/`):** `5` gate learning guides (`G1`-`G5`) + `27`-concept glossary ([`docs/learn/README.md`](docs/learn/README.md)), `8` captured run logs + [`MANIFEST.md`](docs/evidence/MANIFEST.md), `13` tracked security items (`8` applied in S1, `5` deferred to S2 in [`docs/security.md`](docs/security.md)), and `14` Agile labels.
* **Frontend Skeleton (`giftlink-frontend/`):** Course template React 18 scaffold (`12` files under `src/`, `16` `.jpeg` product images under `public/images/`), untouched until Stage S2.

```text
ibm_fsjs_c11_giftlink/
├── .github/                  # Governance INDEX.md, user-story/PR templates, and ci.yml
├── docs/
│   ├── evidence/             # Run logs (8 files) and task-to-commit MANIFEST.md
│   ├── learn/                # Gate guides G1-G5 and 27-concept glossary
│   └── security.md           # S1 applied controls vs. S2 backlog security items
├── giftlink-backend/         # Express 5 REST API, MongoDB connector, seed loader, 27 test entries
├── giftlink-frontend/        # React 18 course starter skeleton (reserved for Stage S2)
├── scripts/                  # Node 26 runtime guard (check-node.mjs)
├── sentiment/                # Express 5 AFINN sentiment microservice, 7 tests
├── CHANGELOG.md              # SemVer release ledger (v0.1.0 S1 baseline)
├── LICENSE                   # Apache License 2.0 (upstream IBM + 2026 Juan Diego Saire)
├── README.md                 # Project architecture, scope, and S1 verification guide
├── compose.yaml              # MongoDB 8.2.12 dev (27017) and throwaway test (27018) services
├── eslint.config.js          # Root ESLint flat configuration for backend, sentiment, and scripts
└── package.json              # Root lint, test, and Node 26 pre-script hooks
```

---

## 5. Security Controls & Stage S1 vs. Stage S2 Posture

All departures from the course template are tracked in [`docs/security.md`](docs/security.md):

* **Applied in Stage S1 (`8` controls):** `1h` Bearer JWT profile identity ([#13](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/issues/13), [#15](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/issues/15)), anti-enumeration `401` login ([#14](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/issues/14)), `express-validator` chains on auth routes ([#16](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/issues/16)), escaped `$regex` search filters, git-ignored `.env` files with `JWT_SECRET` startup checks, authenticated local MongoDB (`compose.yaml`), and `10`-round `bcryptjs` password hashing.
* **Deferred to Stage S2 (`5` open backlog items):** Rate-limiting on login/register ([#17](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/issues/17)), unique database index on `users.email` ([#18](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/issues/18)), minimum password length policy ([#19](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/issues/19)), authenticated `POST /api/gifts` ([#20](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/issues/20)), and browser token storage design ([#12](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/issues/12)).

---

## 6. Run & Verify Locally

Requires **Node.js 26** (pinned in [`.node-version`](.node-version)) and **Docker** for MongoDB 8.2.12:

```bash
# 1. Clone and create local .env files from samples (git-ignored)
git clone https://github.com/jdsaire/ibm_fsjs_c11_giftlink.git && cd ibm_fsjs_c11_giftlink
cp .env.sample .env && cp giftlink-backend/.env.sample giftlink-backend/.env && cp giftlink-backend/util/import-mongo/.env.sample giftlink-backend/util/import-mongo/.env

# 2. Install root, backend, and sentiment dependencies on Node 26
npm ci && npm --prefix giftlink-backend ci && npm --prefix sentiment ci

# 3. Start MongoDB 8.2.12 (dev on 27017, throwaway test instance on 27018)
docker compose up -d mongo && docker compose --profile test up -d mongo-test

# 4. Run ESLint and all 34 Stage S1 backend + sentiment tests
npm run lint && npm test

# 5. Start the API (port 3060) and sentiment service (port 3000) in separate shells
npm --prefix giftlink-backend start
npm --prefix sentiment start
```

Every pull request to `main` is gated by [`.github/workflows/ci.yml`](.github/workflows/ci.yml) (`ci` job), which provisions MongoDB `8.2.12` and runs `npm run lint` plus `npm test`.

---

## 7. Documentation & Open Stage S2 Backlog

* **Learning Guides & Glossary:** [`docs/learn/README.md`](docs/learn/README.md) (`G1`-`G5` walkthroughs and `K01`-`K41` concepts)
* **Run Evidence & Rubric Manifest:** [`docs/evidence/MANIFEST.md`](docs/evidence/MANIFEST.md)
* **Security Ledger:** [`docs/security.md`](docs/security.md)
* **Open Stage S2 Issues:** React storefront and auth stories ([`#6`](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/issues/6)-[`#12`](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/issues/12)), security hardening ([`#17`](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/issues/17)-[`#20`](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/issues/20)), and `v1.0.0` release preparation ([`#21`](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/issues/21)).

---

## 8. Release Ledger & Portfolio Links

* **Release Ledger:** [`CHANGELOG.md`](CHANGELOG.md) (current anchor: [`v0.1.0`](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/releases/tag/v0.1.0))
* **Portfolio Hub:** [jdsaire.com](https://jdsaire.com) · [`jdsaire/designops`](https://github.com/jdsaire/designops)

---

## 9. Program Scope Notice, Known Limits & License

* **Program Scope Notice:** Built for the IBM *JavaScript Full Stack Capstone Project* (`Course 11`) on top of the [IBM Skills Network capstone starter template](https://github.com/ibm-developer-skills-network/tqqej-fullstack-capstone-template), rebuilt on Node.js 26, Express 5, ES modules, and MongoDB 8.2.12.
* **Known Limits (Stage S1):** Plain modern JavaScript (no TypeScript); no frontend unit tests yet (`giftlink-frontend/` remains at the starter skeleton until Stage S2); uncompressed starter product photos in `giftlink-frontend/public/images/` (tracked under `#21`); login/register rate limiting pending (`#17`); lexicon sentiment scores average stemmed AFINN word weights, so short phrases such as `"This is fine"` score negative ([`G4-sentiment.md`](docs/learn/G4-sentiment.md#k23-lexicon-sentiment)).
* **License:** Licensed under the [Apache License, Version 2.0](LICENSE). Original starter scaffold Copyright IBM Corp.; architecture extensions, hardening, and documentation Modifications Copyright 2026 Juan Diego Saire.
