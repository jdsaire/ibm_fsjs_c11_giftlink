# PLAN · P1-C11 S1 — repo, backlog, data and back end

Prompt: `out/active/P1-C11/P-CC-P1-C11-S1-v1_0.xml` (governs) · brief `BRIEF-CC-P1-C11-S1-v1_1.md` · 3 Dec 2026

## Context

GiftLink is the IBM full-stack capstone (C11), rebuilt privately on the current stack (GL-Q1…GL-Q12). S1 creates the private repo from the IBM template, sets up the Agile backlog, seeds MongoDB 8.2 with the 16 gifts, and ports the back end: gifts, search, sentiment, register, login and update, each with supertest API tests and a learning-mode doc for JD. Graded names, routes and ports never change (SCOPE §6). Preflight measured every fact used here; the prompt's `<verified_state>` is the record.

## 1. Instructions 1–16, answered (from preflight)

| # | Answer |
|---|---|
| 1 | S0's six smoke checks passed. Versions are unchanged since S0 except mongodb (7.10.0 published today) → **7.9.1 kept (ruled)** |
| 2 | fnm → node v26.14.0 · npm 11.21.3 · Docker 29.5.2 (Colima) · mongosh 2.14.3 · gh 2.96.0 logged in as jdsaire |
| 3 | Global git user unset (left alone) · noreply `88201583+jdsaire@users.noreply.github.com` · template-commit author checked at G1 |
| 4 | Tool shell is zsh; `~/.local/node/bin` v24.20.0 wins. Every Node command runs `eval "$(fnm env --shell zsh)" && …` |
| 5 | **bcryptjs 3.0.3 (ruled)** |
| 6 | Repo name free, `~/dev` path absent, template head d8c4bbd = SCOPE, created `--private` |
| 7 | 84 Task/`{{insert}}` lines in 11 code files → **template code, ported out (ruled)** |
| 8 | Top level: `.gitignore LICENSE README.md giftlink-backend/ giftlink-frontend/ sentiment/` (kept) |
| 9–11 | Graded-file skeletons mapped; D-03 confirmed (giftRoutes has no import or router) |
| 12–13 | 16 docs; the category typos make D-07 open; D-08 = 3 |
| 14 | Endpoint contracts: see the prompt's `<verified_state>` |
| 15 | No logged-in browser → `userstories.png` is reported at G1; CW-1 rules the method |
| 16 | **Compose test container (ruled)** |

## 2. Rulings recorded

Preflight /ask: course text = template code, ported out · mongodb 7.9.1 exact · sentiment uses the lab's band (< 0 negative · 0–0.33 neutral · > 0.33 positive).

Plan /ask: **bcryptjs 3.0.3** · **compose test container** (mongo:8.2.12, port 27018) · **node:test** runner (built in, no runner dependency) · **local secrets generated** with `openssl rand` into the git-ignored `.env` files, never printed or committed (brief §8's "JD types every credential" stays for account credentials).

Decided in this plan (accepting the plan rules them):
- **Sentiment input:** JSON body `{sentence}`, with `?sentence=` also accepted so the lab's call works.
- **Start-up seeding:** kept, as the lab has it, but as an explicit `await loadData()` in `app.js`, skipped when `NODE_ENV=test`. `util/import-mongo/index.js` runs itself only when executed directly (`import.meta.main`).
- **Evidence:** `docs/evidence/` with `inserted_items.txt`, `mainpage.txt`, `item_detail.txt`, `search_item.txt`, `register.txt`, `login.txt`, `sentiment.txt` (exact stems, `.txt` marks them as text) + `MANIFEST.md`.
- **Archive:** `handoff/v1/` (a new repo has no convention) with its README and a `handoff/README.md` index.
- **Dev tooling:** `node --watch` replaces nodemon. pino-pretty 13.2.0 is a dev dependency, used only outside production and test.
- **dotenv 18:** loaded with `quiet: true`, so evidence output carries no dotenv banner lines.

## 3. Node fail-loud mechanism (GL-Q12)

- Each package (root, `giftlink-backend`, `giftlink-backend/util/import-mongo`, `sentiment`) gets `"engines": {"node": ">=26 <27"}` and an `.npmrc` with `engine-strict=true`.
- Root `.node-version` = `26`, so fnm `--use-on-cd` selects it in JD's Terminal.
- `scripts/check-node.mjs`: exits 1 with "GiftLink needs Node 26 (found vX). Run: fnm use 26". It's wired as `preinstall`, `prestart`, `pretest` and `predev` in every package, so it covers the case where engine-strict skips the root project. The root `scripts/` folder is the one addition outside the standard taxonomy, justified in its README.
- Proven once at G1: `npm install` on the shell's default v24.20.0 fails with the message, and the same command on v26.14.0 passes.

## 4. Port map (template file → modern file, same path and name)

| File | Change |
|---|---|
| root `package.json` (new, private) | `"type":"module"`; dev deps eslint 10.16.0, @eslint/js 10.0.1, globals 17.15.0; scripts `lint`, `test` (runs each package's tests via `npm --prefix`) |
| `eslint.config.js` (new) | Flat config, @eslint/js recommended + globals.node over `giftlink-backend/**` and `sentiment/**`; ignores node_modules and `giftlink-frontend/**` (until S2) plus a **temporary list of unported files** that shrinks each gate and is empty after G4 |
| `compose.yaml` (new, root) | `mongo` (mongo:8.2.12, 27017, volume, root credentials from root `.env`) + `mongo-test` (profile `test`, 27018, no volume) |
| `giftlink-backend/package.json` | `"type":"module"`; express 5.3.0, mongodb 7.9.1, dotenv 18.0.10, cors 2.8.6, pino 10.4.0, pino-http 11.0.0, express-validator 7.3.2, jsonwebtoken 9.0.3, bcryptjs 3.0.3; dev supertest 7.3.2, pino-pretty 13.2.0; drops mocha, chai, sinon, nodemon, @testing-library/*; scripts `start`, `dev` (node --watch), `test` (node --test) |
| `logger.js` | ESM; pino with pretty transport in dev, plain JSON in production, `silent` in test |
| `models/db.js` | ESM; one `MongoClient` created once, `dbInstance` cached, `giftdb` (Tasks 1–3 done) |
| `routes/giftRoutes.js` | D-03 fixed (express, router, db import); `GET /`, `GET /:id` → 404 "Gift not found"; `POST /` → 201 with `{_id: insertedId, ...body}` (replaces the removed `ops[0]`) |
| `routes/searchRoutes.js` | Name regex only if non-blank; category and condition exact; `age_years` `$lte` parseInt |
| `routes/authRoutes.js` (new, G5) | Register, login, update per the G5 rulings; express-validator chains defined |
| `app.js` | ESM; `app.use(cors())` (Express 5 rejects `"*"`); express.json; pino-http; mounts `/api/gifts`, `/api/search`, `/api/auth`; GET `/`; 500 handler (Express 5 async forwarding); exports `app`; listens on 3060 only when run directly; explicit seeding |
| `util/import-mongo/{index.js,package.json}` | ESM, mongodb 7.9.1, dotenv 18; exports `loadData`; self-runs only via `npm start`; prints "Inserted documents: 16" |
| `sentiment/package.json` | `"type":"module"`; express 5.3.0, natural 8.2.6, pino 10.4.0, pino-http 11.0.0, dotenv 18.0.10; dev supertest, pino-pretty; drops axios and express-pino-logger |
| `sentiment/logger.js` (new) | Mirrors the back end's logger (the template's `./logger` was missing) |
| `sentiment/index.js` | Exports `app`; `POST /sentiment`; AFINN analyzer with PorterStemmer; lab bands; 200 `{sentimentScore, sentiment}`, 400 `{error}`, 500 `{message}`; port `PORT` or 3000 |
| `.env.example` ×3 (root, backend, import-mongo) | Placeholders only. Root: `MONGO_INITDB_ROOT_USERNAME/PASSWORD`. Backend: `MONGO_URL`, `MONGO_TEST_URL` (27018), `JWT_SECRET`. Import-mongo: `MONGO_URL` |
| Tests | `giftlink-backend/test/{helpers.js,gifts.test.js,search.test.js,auth.test.js}`. helpers.js swaps `MONGO_URL` for `MONGO_TEST_URL` before importing `app`, seeds the 16 gifts and clears `users`. `sentiment/test/sentiment.test.js` needs no DB. Runs `--test-concurrency=1` |

`giftlink-frontend/` is untouched.

## 5. Gates and commits

Effort and budget per gate (Run protocol 2, 12): G1 High 60 · G2 Medium 30 · G3 High 60 · G4 Medium 30 · G5 High 60 · G6 Medium 30 · archive Low 15. Any check past 10 min stops and reports. Every Node command runs via fnm on v26.14.0, and every report prints `node -v`.

**G1 Repo + backlog** (K02, K03, K04, K05, K33, K41)
1. Spec re-check → `gh repo create … --private --template …` → `gh repo clone` to `~/dev/ibm_fsjs_c11_giftlink` → visibility = private, 83 tree entries.
2. Print the template commit's author. If it isn't `jdsaire <noreply>` → **STOP, /ask** (expected: profile name "Juan Diego S.").
3. Set and print the repo-local identity; confirm the global identity is still unset.
4. Branch `deploy/v1-s1-backend`.
5. `chore(repo): pin Node 26, add lint, env examples and README skeleton`. Includes the `.env` line in `.gitignore`, generated `.env` files (ignored), and `check-ignore` proof.
6. Push → `gh pr create` → print the PR URL.
7. Fail-loud proof on v24, then v26.
8. `docs(backlog): add user-story issue template` (front matter + the exact §4 body).
9. Via `gh`: 4 labels (technical debt yellow) and 11 stories. Triage: 1 (finish user stories) `new`; 2, 3, 4, 5, 6, 7 `backlog`; 8 (comments) `new`; 9, 10 `icebox`; 11 `technical debt`.
10. `docs(learn): add G1 learning doc and concept index`. Push.
- **STOP: APPROVED GATE G1**

**G2 Data** (K13, K16, K17, K22, K37)
1. `feat(data): add compose file for MongoDB 8.2.12 and the test instance`.
2. `refactor(data): port the seed import to ES modules and driver 7.9.1`.
3. **STOP for the D-07 ruling.** If normalizing: `fix(data): normalize seed categories (D-07)`, before/after distribution, still 16 docs.
4. Import → `docs(evidence): add inserted_items and mongosh validation` (show databases, collections, count 16, find id 429).
5. `docs(learn): add G2 learning doc`. TD-02 is paid by the driver pin.
- **STOP: APPROVED GATE G2**

**G3 Gift + search** (K01, K06, K07, K08, K09, K10, K12, K14, K15, K34)
1. `refactor(backend): move the API to ES modules and the pinned stack`: package.json, lockfile, logger.js.
2. `feat(db): reuse one MongoDB client per process`.
3. `feat(gifts): implement the gift list and detail routes`.
4. `feat(search): implement search filters`.
5. `feat(app): wire routes, CORS, logging and errors on Express 5`.
6. `test(api): cover gifts and search` (16 items, id 424, 404, D-08 = 3, blank name, combined filters).
7. `docs(evidence): add mainpage, item_detail and search_item`.
8. `docs(learn): add G3 learning doc`.
- D-01 (mount at `/api/search`) is stated for CW-1. Lint and tests pass after each commit.
- **STOP: APPROVED GATE G3**

**G4 Sentiment** (K23, K24)
1. `refactor(sentiment): move to ES modules, pino-http and natural`: package.json, lockfile, logger.js.
2. `feat(sentiment): score sentences with the course's three bands`.
3. `test(sentiment): cover positive, neutral, negative and missing input`. Sentences are picked after measuring their scores, well inside each band.
4. `docs(evidence): add sentiment samples` + `docs(learn): add G4 learning doc`.
- Lint ignore list empty → TD-07 paid.
- **STOP: APPROVED GATE G4**

**G5 Auth** (K11, K18, K19, K20, K22)
1. `feat(auth): add register and login routes`: authRoutes.js, mounted at `/api/auth`, express-validator on inputs.
2. `test(auth): cover register and login`: duplicate email, unknown user, wrong password.
3. **STOP for the rulings, each with a recommendation:**
   - D-04: payload `{user:{id}}` + `expiresIn` (proposal 1h).
   - D-05: Bearer-token middleware identifies the user (proposal yes).
   - TD-14: proposal express-rate-limit 8.7.5 on login/register, or accept as debt.
   - Login failure status: proposal 401 with one shared message instead of the lab's 404 'Wrong pasword'.
4. `fix(auth): …` commits for any ruling that changes register or login.
5. `feat(auth): add profile update with validation`.
6. `test(auth): cover update and its failure paths`.
7. `docs(evidence): add register and login` (authtoken cut).
8. `docs(learn): add G5 learning doc`.
- Round-trip by curl in the report.
- **STOP: APPROVED GATE G5**

**G6 Close** (no new concepts; the index is its doc)
1. Clean `npm ci` in each package on v26 → `npm test` + `npm run lint`, last lines quoted.
2. `docs: complete README and folder READMEs`. New folders: docs, docs/learn, docs/evidence, handoff, handoff/v1, scripts, both test folders. Touched folders: giftlink-backend, models, routes, util, util/import-mongo, sentiment. Root README links `docs/learn/README.md` as the glossary.
3. `docs(evidence): add the rubric manifest`: Tasks 1–8, 11 and local runs of 13–17 → path → commit; D-19 and GL-Q7 notes.
4. `docs(learn): complete the concept index`.
5. Checks:
   - link count n/n
   - secret scan by hand over `git log -p --all` (no gitleaks)
   - `git check-ignore` on every `.env`
   - attribution grep over messages, authors, branch, PR and files
   - SCOPE §6 line-by-line check
6. PR body completed. Push.
- **STOP: APPROVED GATE G6**

**Archive (after G6)**
1. `docs(handoff): archive the S1 plan and completion report` → `handoff/v1/PLAN-P1-C11-S1-backend.md` (this plan as accepted), `COMPLETION-REPORT-P1-C11-S1.md`, folder README, `handoff/README.md` index row. Push. Print the PR URL. No merge.
2. CW trigger saved to `out/active/P1-C11/S1-run/TRIGGER-CW-POST-DEPLOY-SYNC-P1-C11-S1.md`.
3. Six-line relay, `Go to: COWORK`, and the paste block in chat.

## 6. Learning docs (`docs/learn/`, GL-Q3)

`README.md` (index of every concept id with links, doubling as the glossary) · `G1-repo-and-backlog.md` · `G2-data.md` · `G3-gifts-and-search.md` · `G4-sentiment.md` · `G5-auth.md`.

Each doc has:
- the concept ids it covers
- a read-along tour: open file → look at lines → what it does → C#/.NET twin (STACK-PRIMER vocabulary)
- one "try it" command JD can run
- the questions it answers

## 7. Doctrine omissions (stated)

- No GitHub Pages: nothing renders in S1; S3 deploys.
- No preview-browser review and no regression matrix: no page renders.
- No copy dictionaries: there is no copy layer.
- No README in `giftlink-frontend/` or `.github/`: S2 owns the front end; the dot folder is tooling.

## 8. Verification (end to end)

- **Every commit:** `npm run lint` clean; tests written so far pass (`npm test` from the root on v26.14.0).
- **G1:** `gh api repos/jdsaire/ibm_fsjs_c11_giftlink --jq .visibility` → private · `git log --format='%an <%ae>'` · `gh label list` · `gh issue list --state all --json number,title,labels` · v24 install fails with the guard message, v26 install passes.
- **G2:** `docker compose up -d mongo` · `npm start` in import-mongo → "Inserted documents: 16" · mongosh `show databases` / `show collections` / `db.gifts.countDocuments()` = 16.
- **G3:** `npm start` (3060) → `curl …/api/gifts` = 16 · `/api/gifts/424` = one gift · `/api/gifts/999` = 404 · the lab's search curl = 3 · tests against `mongo-test` (27018).
- **G4:** `curl -X POST localhost:3000/sentiment -H 'Content-Type: application/json' -d '{"sentence":"…"}'` for three sentences, plus `?sentence=` once.
- **G5:** curl register → login → update; duplicate → 400; failed login → the ruled status.
- **G6:** clean `npm ci` + test + lint on v26; secret, attribution and link checks; SCOPE §6 list.

Servers started by this run (3060, 3000, compose 27017/27018) are stopped at G6. Nothing else on those ports is touched.
