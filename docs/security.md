# Security: course instructions vs this build

What the course template and labs specify, what this build does instead, and where each difference is tracked. Applied changes are in PR #1, each with an issue that the PR closes on merge. Deferred ones are on the backlog with a triage label (`new`, `backlog` or `icebox`) and a type label (`bug`, `enhancement` or `technical debt`).

## Applied in S1

| Area | Course instructions | This build | Tracked |
|---|---|---|---|
| Who can update a profile | `PUT /api/auth/update` takes the user from a plain `email` header, so anyone can rename any account | A verified `Authorization: Bearer` token names the user; no token, a forged one or an expired one gets 401 (ruling D-05) | [#13](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/issues/13) `bug` |
| Failed login | 404 `User not found` and 404 `Wrong pasword` (typo included); the two messages reveal which emails are registered | 401 `Invalid email or password` for both, with matching response time (ruling) | [#14](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/issues/14) `bug` |
| Login token lifetime | Signed with no expiry | `{user: {id}}` with `expiresIn: '1h'` (ruling D-04) | [#15](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/issues/15) `enhancement` |
| Input validation | Update calls `validationResult` with no rules defined; register and login have none | Rules on every auth route; 400 lists every failed field | [#16](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/issues/16) `bug` |
| Search text | The user's text goes straight into `$regex` | Special characters are escaped, so the text matches literally; a non-numeric `age_years` gets 400 | Fixed while porting (G3) |
| Secret files | The template's `.gitignore` ignores `.env.*.local` but not `.env` | `.env` is ignored in every folder; secrets are long random values generated locally; only placeholder `.env.sample` files are committed; the API refuses to sign tokens without `JWT_SECRET` | Fixed in G1 |
| Database access | Not specified | The local MongoDB requires a user and password (from the git-ignored `.env`); tests run against a separate throwaway instance | Fixed in G2 |
| Password storage | A salted bcrypt hash | Same approach: bcryptjs with 10 salt rounds | — |

## Deferred, on the backlog

| Area | Today | Planned | Tracked |
|---|---|---|---|
| Repeated login attempts | No limit (TD-14, accepted as debt by ruling) | Rate-limit login and register before the public deploy | [#17](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/issues/17) `technical debt` · `icebox` |
| Duplicate emails | Checked by a lookup; two simultaneous registrations could both succeed | Unique index on `users.email` | [#18](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/issues/18) `technical debt` · `backlog` |
| Password strength | Any non-empty password | A minimum length, once decided | [#19](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/issues/19) `enhancement` · `new` |
| Posting gifts | `POST /api/gifts` takes any body from anyone (D-23, from the template) | Require login and validate the fields, once ruled | [#20](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/issues/20) `bug` · `new` |
| Where the browser keeps the token | The course front end uses `sessionStorage` | Decided in S2 | [#12](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/issues/12) `technical debt` (research story) |
