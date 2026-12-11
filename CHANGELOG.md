# Changelog

All notable changes to this project are documented in this file. The format follows Keep a Changelog and Semantic Versioning (`SemVer 2.0.0`).

| PR | Issue | Version | Date | Summary of Changes |
|---|---|---|---|---|
| [#22](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/pull/22) | `#2-#9, #12, #17-#21` | `v1.0.0` | 2026-12-10 | Public release: React S2 storefront (`MainPage`, `SearchPage`, `DetailsPage`, `RegisterPage`, `LoginPage`, `Profile`), MongoDB unique email index, auth rate limiting, `POST /api/gifts` Bearer auth + field checks, Vite 5 + Vitest suite (`61` tests), CI workflow (`ci`), compressed `<250 KB` media, and C06/C12 documentation |
| [#1](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/pull/1) | `#13-#16` | `v0.1.0` | 2026-07-10 | Retroactive S1 API baseline: Express backend (`giftRoutes`, `authRoutes`, `searchRoutes`), Natural sentiment worker, MongoDB Docker Compose setup, auth/search hardening, and initial backend test suite |

## [1.0.0] - 2026-12-10

### Added
- React 18 SPA under `giftlink-frontend/` built with Vite 5: catalogue browsing (`MainPage`), multi-facet search (`SearchPage`), item details with authenticated comments (`DetailsPage`), registration (`RegisterPage`), login (`LoginPage`), and profile name updates (`Profile`).
- `POST /api/gifts/:id/comments` endpoint for signed-in member reviews on gift detail pages (`#9`).
- Express `MemoryStore` auth rate limiters (`10` attempts per `15` minutes) for `/api/auth/login` and `/api/auth/register` (`#17`).
- Unique index on `users.email` in MongoDB with duplicate-key `409`/`400` handling (`#18`).
- Root orchestration scripts (`bootstrap`, `setup:env`, `lint`, `test`, `build`), unified ESLint flat config, `.github/workflows/ci.yml` (`ci` job), `.github/INDEX.md`, `.github/pull_request_template.md`, desktop/mobile WebP previews, and 9-section C06/C12 README.

### Changed
- Enforced minimum `8`-character password requirement in auth routes (`#19`).
- Protected `POST /api/gifts` with `requireAuth` Bearer JWT verification and `express-validator` field checks (`#20`).
- Documented browser JWT `sessionStorage` design choice and expiry pairing in [`docs/security.md`](docs/security.md) (`#12`).
- Upgraded `.github/ISSUE_TEMPLATE/user-story.md` with fenced Gherkin acceptance criteria and default `new` label.
- Compressed all gift catalogue JPEG assets and landing backgrounds under `250 KB`, and removed local macOS `.DS_Store` artifacts.

### Removed
- Removed internal S1 handoff staging directory (`handoff/`) prior to public promotion.

## [0.1.0] - 2026-07-10

### Added
- Initial Express API (`giftlink-backend`), sentiment microservice (`sentiment`), seed loader (`import-mongo`), and static landing shell under [`PR #1`](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/pull/1).
- Bearer JWT enforcement on `PUT /api/auth/update` (`#13`), unified `401` login failure response (`#14`), `1h` JWT expiration (`#15`), and auth input rules (`#16`).
