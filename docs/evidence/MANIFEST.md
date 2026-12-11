# Evidence manifest

Every course task this stage (S1) covers, with its evidence and the commit it was taken at. The repository is private (GL-Q2), so each "GitHub URL" task points at a file path at a named commit. Links open the file at that commit.

| Task | What the course asks for | Evidence | Commit |
|---|---|---|---|
| 1 | User-story issue template | [`.github/ISSUE_TEMPLATE/user-story.md`](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/blob/05ab8cf0cc1bb23f2842a3d5176454c072e1850c/.github/ISSUE_TEMPLATE/user-story.md) | `05ab8cf` |
| 2 | `userstories.png`: at least 8 labelled stories | Pending: capture method to be ruled. The backlog itself: issues #2–#12 with `new`, `backlog`, `icebox` and `technical debt` labels (#13–#20 add the security items) | n/a |
| 3 | `inserted_items`: the 16 documents inserted | [`docs/evidence/inserted_items.txt`](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/blob/441dac75a3b025b21ad31db9b3e19555720e8c6e/docs/evidence/inserted_items.txt) | `441dac7` |
| 4 | `db.js` connects to MongoDB | [`giftlink-backend/models/db.js#L15-L18`](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/blob/514dcb0d8cd6eb76712a2a519b70a34a4e6634c0/giftlink-backend/models/db.js#L15-L18) | `514dcb0` |
| 5 | `giftRoutes.js`: both GET routes and the database connection | [`giftlink-backend/routes/giftRoutes.js#L7-L23`](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/blob/a91e5df5b4c0635384d618241ed966c599f4afa5/giftlink-backend/routes/giftRoutes.js#L7-L23) | `a91e5df` |
| 6 | `searchRoutes.js`: the category filter | [`giftlink-backend/routes/searchRoutes.js#L21-L23`](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/blob/b1e8b53c51d808eb30e8af73003316c302b613c6/giftlink-backend/routes/searchRoutes.js#L21-L23) | `b1e8b53` |
| 7 | `app.js` serves `/api/search` | [`giftlink-backend/app.js#L29`](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/blob/4123958941874dc5b3dc5844c67534c74691674b/giftlink-backend/app.js#L29) | `4123958` |
| 8 | Sentiment `index.js` imports `natural` | [`sentiment/index.js#L5`](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/blob/930b1efeb07f291222f896cf2727653b545c61ea/sentiment/index.js#L5) | `930b1ef` |
| 9 | `RegisterPage.js`: `method` and `headers` | [`giftlink-frontend/src/components/RegisterPage/RegisterPage.js`](../../giftlink-frontend/src/components/RegisterPage/RegisterPage.js) | `108abf0` (S2) |
| 10 | `LoginPage.js`: `content-type` and `Authorization` headers | [`giftlink-frontend/src/components/LoginPage/LoginPage.js`](../../giftlink-frontend/src/components/LoginPage/LoginPage.js) | `108abf0` (S2) |
| 11 | `authRoutes.js`: register, login and update | [`giftlink-backend/routes/authRoutes.js`](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/blob/e610daa8c034de779a450312acf71f23b8152d2b/giftlink-backend/routes/authRoutes.js) | `e610daa` |
| 13 | `mainpage`: all gifts by curl | [`docs/evidence/mainpage.txt`](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/blob/ecfce641c18fcc5d34042ac9c23b146ccaecb61a/docs/evidence/mainpage.txt) | `ecfce64` |
| 14 | `register` by curl (token cut) | [`docs/evidence/register.txt`](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/blob/35b88ae70268637ca07a591f97c9a9417903faea/docs/evidence/register.txt) | `35b88ae` |
| 15 | `login` by curl (token cut) | [`docs/evidence/login.txt`](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/blob/35b88ae70268637ca07a591f97c9a9417903faea/docs/evidence/login.txt) | `35b88ae` |
| 16 | `item_detail`: one gift by curl | [`docs/evidence/item_detail.txt`](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/blob/ecfce641c18fcc5d34042ac9c23b146ccaecb61a/docs/evidence/item_detail.txt) | `ecfce64` |
| 17 | `search_item`: the course's search by curl | [`docs/evidence/search_item.txt`](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/blob/ecfce641c18fcc5d34042ac9c23b146ccaecb61a/docs/evidence/search_item.txt) | `ecfce64` |
| 18 | CI and ESLint automation (`ci.yml`, `eslint.config.js`) | [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml) · [`eslint.config.js`](../../eslint.config.js) | S2 (`v1.0.0`) |

Tasks 9, 10, and 18 are completed in S2 alongside the React SPA, media optimization, and GitHub Actions `ci` pipeline. Tasks 13–17 record local S1 API runs; Task 12 (container deployment) stays deferred in the backlog (`icebox`).

## Notes

- **Not submitted (GL-Q7).** This pack is produced as if submitting, for both grading options; nothing is sent to Coursera.
- **Repository name (D-19).** Task 2's screenshot is meant to show the repo `fullstack-capstone-project`; this build's repo is `ibm_fsjs_c11_giftlink` (GL-Q2), an accepted deviation.
- **Search path (D-01).** Option 2 Task 7 says `/api/gifts/search`; Option 1 and the lab mount `/api/search`, which this build uses (confirmed at S1 G3).
- **Lint coverage (D-02).** The course's lint step targets `auth.js`, a file it never builds; this build lints every back-end and sentiment file.
- **Security.** Where the build departs from the course's auth and data instructions, and why: [../security.md](../security.md).
