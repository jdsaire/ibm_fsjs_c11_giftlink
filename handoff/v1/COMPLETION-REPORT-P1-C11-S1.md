# Completion report · P1-C11 S1: repo, backlog, data and back end

Run 3–4 Dec 2026 · branch `deploy/v1-s1-backend` · PR https://github.com/jdsaire/ibm_fsjs_c11_giftlink/pull/1 (open, not merged) · plan: [PLAN-P1-C11-S1-backend.md](PLAN-P1-C11-S1-backend.md)

## 1. Commits

On `deploy/v1-s1-backend`, after the template-creation commit `b50e240`, all in PR #1:

- `7b8d24a` — "chore(repo): pin Node 26, add lint, env samples and README skeleton"
- `05ab8cf` — "docs(backlog): add user-story issue template"
- `7856426` — "docs(learn): add G1 learning doc and concept index"
- `0915324` — "feat(data): add compose file for MongoDB 8.2.12 and the test instance"
- `c4fc613` — "refactor(data): port the seed import to ES modules and driver 7.9.1"
- `eb445b9` — "fix(data): normalize two seed category typos (D-07)"
- `441dac7` — "docs(evidence): add inserted_items and mongosh validation"
- `9a889aa` — "docs(learn): add G2 learning doc"
- `aa46db2` — "refactor(backend): move the API package to ES modules and the pinned stack"
- `514dcb0` — "feat(db): reuse one MongoDB client per process"
- `a91e5df` — "feat(gifts): implement the gift list and detail routes"
- `b1e8b53` — "feat(search): implement search filters"
- `ded0439` — "feat(app): wire routes, CORS, logging and errors on Express 5"
- `a6655ce` — "test(api): cover the gift and search routes"
- `ecfce64` — "docs(evidence): add mainpage, item_detail and search_item"
- `e5be2b0` — "docs(learn): add G3 learning doc"
- `84414b0` — "refactor(sentiment): move to ES modules, pino-http and natural"
- `930b1ef` — "feat(sentiment): score sentences with the course's three bands"
- `8036865` — "test(sentiment): cover positive, neutral, negative and missing input"
- `4168bf7` — "docs(evidence): add sentiment samples"
- `2d067ee` — "docs(learn): add G4 learning doc"
- `4123958` — "feat(auth): add register and login routes"
- `c09dc69` — "test(auth): cover register and login"
- `2a3cb3c` — "fix(auth): expire tokens after one hour (D-04)"
- `4fe5aca` — "fix(auth): answer failed logins with 401 and one message"
- `d6d1842` — "feat(auth): add Bearer-token middleware (D-05)"
- `e610daa` — "feat(auth): add profile update with validation"
- `736c715` — "test(auth): cover update and its failure paths"
- `35b88ae` — "docs(evidence): add register and login"
- `89bcd85` — "docs(learn): add G5 learning doc"
- `4a8023b` — "docs: complete README and folder READMEs, add security notes"
- `4764399` — "docs(evidence): add the rubric manifest"
- `5886c1b` — "docs: describe the sentiment scorer as having no machine-learning model"
- (this commit) — "docs(handoff): archive the S1 plan and completion report"

33 commits before this one, one per discrete item. Two splits: the D-04 and login-status rulings each landed as their own `fix(auth)` commit after the register/login commit, and the Bearer middleware landed apart from the update route.

## 2. Outcome

A private repository built from the IBM capstone template now holds a working GiftLink back end on Node 26, Express 5 and ES modules: MongoDB 8.2.12 in compose (dev on 27017, a throwaway test instance on 27018) seeded with the 16 gifts; the gift, search and account APIs on port 3060; the sentiment service on port 3000. 34 API tests (27 back end, 7 sentiment) pass from a clean install and ESLint reports zero problems. The Agile backlog has the user-story template, the four course labels and 19 issues: the 11 course stories plus 8 security items. One learning doc per gate explains the code with C#/.NET twins. The invariant held: every graded file name, route, port, database name, collection, seed count, template path and label in SCOPE §6 is unchanged, checked at G6.

## 3. Results

| # | Criterion | Result |
|---|---|---|
| 1 | Gates halted and released by exact phrase; reports carry elapsed, concepts, doc, Node | PASS with one gap: every gate halted and released on its phrase (table in §7). G1's elapsed time was not measured because the Plan's acceptance time was not recorded |
| 2 | Private repo, template top level unchanged, PR open, URL printed | PASS: visibility private; PR #1 open from `deploy/v1-s1-backend` to `main` |
| 3 | Authorship jdsaire; template commit ruled; global config unset | PASS: 33 of 33 commits authored and committed by `jdsaire <88201583+jdsaire@users.noreply.github.com>`; b50e240 (author "Juan Diego S.", committer GitHub) accepted by ruling; `git config --global user.name` unset |
| 4 | Node other than 26 fails loudly; all gates on v26.14.0 | PASS: install on v24.20.0 stopped with the guard message at G1; every gate ran on v26.14.0 via fnm |
| 5 | Issue template, 4 labels, 11 stories triaged | PASS: `.github/ISSUE_TEMPLATE/user-story.md`; #2–#12 with new, backlog, icebox and technical debt |
| 6 | 16 inserted; mongosh count 16 | PASS: `docs/evidence/inserted_items.txt`, `mongosh_validation.txt` |
| 7 | Gifts 16, gift 424, 404, D-08 search 3 | PASS: `mainpage.txt`, `item_detail.txt`, `search_item.txt`; tests |
| 8 | Sentiment positive, negative, neutral under the 0–0.33 band | PASS: `sentiment.txt` (1, -0.444, 0) |
| 9 | Round trip by curl; ruled statuses | PASS: register 200, duplicate 400, login 200, wrong password and unknown email both 401, update 200 with Bearer, 401 without |
| 10 | Clean install, tests, lint | PASS: `npm ci` ×4; 27/27 and 7/7; lint 0 |
| 11 | SCOPE §6 unchanged | PASS: 6 graded files and template present; 7 routes answer; ports 3060/3000; `giftdb` with `gifts` and `users`, 16 gifts; 4 labels |
| 12 | docs/learn/ per gate, index linked from README | PASS: G1–G5 docs and index; no "coming" entries |
| 13 | MANIFEST Tasks 1–8, 11, 13–17 | PASS: `docs/evidence/MANIFEST.md`, 13 links pinned to commits, all resolve; Task 2 capture pending |
| 14 | No secret in history; `.env` ignored; no lab text | PASS: by-hand scan of `git log -p --all` (28,757 lines) for .env values, JWT shapes, credentialed Mongo URLs, private keys and tokens: 0 (one hit is the template's `[password_of_mongodb_instance]` placeholder); 3 `.env` ignored, 0 tracked; 0 `{{insert`/Task lines in back end and sentiment |
| 15 | No tool attribution anywhere | PASS: 0 in messages, authors, branch, PR, issues and files (three technical phrases about the sentiment scorer reworded to "machine-learning model"; one false positive, "generated with random values") |
| 16 | Links resolve; READMEs | PASS: 121/121 relative links; a README in every folder created or touched |
| 17 | Plan and report archived; relay and paste block | PASS: this folder; relay and trigger saved to the run's records |
| 18 | No tool built; no global dotfile edited | PASS |

## 4. Security: course instructions vs this build

Full table: [docs/security.md](../../docs/security.md).

| Area | Course | This build | Tracked |
|---|---|---|---|
| Profile update identity | `email` header, anyone can rename anyone | Verified Bearer token (D-05) | [#13](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/issues/13) closed by PR #1 |
| Failed login | 404 + "Wrong pasword"; messages reveal accounts | 401, one message, matching timing | [#14](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/issues/14) closed by PR #1 |
| Token lifetime | No expiry | 1 hour (D-04) | [#15](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/issues/15) closed by PR #1 |
| Input validation | Update's chain has no rules; none elsewhere | Rules on every auth route | [#16](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/issues/16) closed by PR #1 |
| Search text | Raw user text in `$regex` | Escaped; non-numeric age 400 | Fixed in G3 |
| `.env` | Template ignores only `.env.*.local` | `.env` ignored; random local secrets | Fixed in G1 |
| Database | Not specified | Credentials required; separate test instance | Fixed in G2 |
| Rate limiting | None | Deferred (TD-14) | [#17](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/issues/17) technical debt · icebox |
| Duplicate emails | Lookup only | Unique index planned | [#18](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/issues/18) technical debt · backlog |
| Password strength | Not set | Needs a ruling | [#19](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/issues/19) enhancement · new |
| `POST /api/gifts` | Open to anyone, any body (D-23) | Needs a ruling | [#20](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/issues/20) bug · new |
| Token storage in the browser | `sessionStorage` | Decided in S2 | [#12](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/issues/12) research story |

## 5. Authorized deviations

- Template-creation commit b50e240 authored by GitHub's profile name: accepted by ruling.
- docker-compose installed with Homebrew: ruled.
- Seed categories: two typos fixed only (D-07): ruled.
- G5 rulings changed the course's auth: D-04, D-05, 401 login, TD-14 as debt.
- Issues #13–#20 and a progress comment on #12, created on the instruction given with the G5 release; GitHub's default `bug` and `enhancement` labels reused, the four graded labels untouched.
- New folders outside the template: `scripts/`, `docs/`, `handoff/`, `giftlink-backend/middleware/`, the two `test/` folders.
- The archived plan drops one model name from its header line, to keep the repository free of product names.

## 6. Decisions resolved autonomously

- Login: an unknown email is compared against a placeholder hash so its timing matches a wrong password.
- Validation errors answer 400 `{errors: [...]}`; register's password rule is only "not empty" (#19 asks for the real rule).
- `requireAuth` placed in its own `middleware/` folder so `POST /api/gifts` can reuse it (#20).
- `POST /api/gifts` kept from the template unguarded, pending #20.
- Evidence files carry the exact command and output; tokens replaced with `<cut>`.
- The demo user `demo.user@example.com` stays in the dev database (first name "Dee" after the round trip).
- Wording "machine-learning model" used where the docs explain the sentiment scorer.

## 7. Gates

| Gate | Released by | Report → release | Elapsed / budget | Node |
|---|---|---|---|---|
| Plan | "Accept plan and Auto Mode" | — | not recorded | v26.14.0 |
| G1 repo + backlog | APPROVED GATE G1 | 18:38 → 18:50 (3 Dec) | not measured / 60 | v26.14.0 |
| G2 data | APPROVED GATE G2 | 18:59 → 19:12 | 9 min / 30 | v26.14.0 |
| G3 gifts + search | APPROVED GATE G3, D-01 confirmed | 19:14 → 19:24 | 2 min / 60 | v26.14.0 |
| G4 sentiment | APPROVED GATE G4 | 19:27 → 12:32 (4 Dec) | ~3 min / 30 | v26.14.0 |
| G5 auth | APPROVED GATE G5. Proceed. (+ security record instruction) | 12:41 → 12:44 | 9:08 / 60 | v26.14.0 |
| G6 close | APPROVED GATE G6 | 12:49 → 12:57 | 5:21 / 30 | v26.14.0 |

No delta notes were needed; no gate was re-posted. TECH-DEBT for CW-1: TD-02 paid (mongodb driver pinned 7.9.1), TD-07 paid (lint covers every back-end and sentiment file), TD-14 accepted as debt (#17).

Documentation files touched: `README.md`; READMEs in `docs/`, `docs/evidence/`, `docs/learn/`, `scripts/`, `giftlink-backend/` and its `models/`, `routes/`, `middleware/`, `test/`, `util/`, `util/import-mongo/`, `sentiment/`, `sentiment/test/`, `handoff/`, `handoff/v1/`; `docs/learn/G1–G5`; `docs/evidence/*` and `MANIFEST.md`; `docs/security.md`.

## 8. Open items carried forward

- Task 2 `userstories.png`: capture method to be ruled (the board has 19 issues).
- #19 password length and #20 `POST /api/gifts` (D-23) need rulings; #17 and #18 are queued.
- S2 front end: send `Authorization: Bearer`, handle 401 on login failure and token expiry; settle token storage (#12).
- Sentiment limit: "This is fine" scores -0.667 because AFINN "fine" +2 and "fines" -2 share a stem; documented, not changed.
- Merging PR #1 closes #13–#16.
