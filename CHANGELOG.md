# Changelog

All notable changes to `jdsaire/ibm_fsjs_c11_giftlink` are documented in this ledger.

| PR | Issue | Version | Merged | Summary of Changes |
|---|---|---|---|---|
| [#27](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/pull/27) | [#26](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/issues/26) | `v0.1.0` | Pending | Add sole-author git identity and attribution CI gate (`.github/scripts/check_authorship.py`) and local `.github/hooks/` |
| [#25](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/pull/25) | Refs [#21](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/issues/21) | `v0.1.0` | 2026-12-11 | Stage S1 repository hygiene baseline: remove `handoff/` and `.DS_Store`, ignore `.DS_Store` in `.gitignore`, add `.github/INDEX.md`, `.github/pull_request_template.md`, fenced-Gherkin `.github/ISSUE_TEMPLATE/user-story.md`, and `.github/workflows/ci.yml` (`ci` job), add `CHANGELOG.md`, and align `README.md` with the C06/C12 `S1 Backend Complete (v0.1.0)` structure |
| [#1](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/pull/1) | [#13](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/issues/13), [#14](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/issues/14), [#15](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/issues/15), [#16](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/issues/16) | `v0.1.0` | 2026-12-04 | Stage S1 backend, seed pipeline, and sentiment service: Node 26 runtime guard, MongoDB 8.2.12 Docker Compose + 16-gift seed importer, Express 5 REST API (`/api/gifts`, `/api/search`, `/api/auth`), AFINN lexicon sentiment service, JWT `1h` Bearer auth middleware, `docs/learn/` G1-G5 guides, `docs/evidence/MANIFEST.md`, `docs/security.md`, and 34 automated `node --test` checks (`27` backend + `7` sentiment) |
