# test

API tests with Node's built-in test runner and supertest. They send real HTTP requests to the app in memory, without opening port 3060.

- [`helpers.js`](helpers.js) points the app at the throwaway database (`MONGO_TEST_URL`, port 27018) and reloads the 16 gifts or clears the users.
- [`gifts.test.js`](gifts.test.js) · [`search.test.js`](search.test.js) · [`auth.test.js`](auth.test.js).
- Run with `npm test` in `giftlink-backend/`, or from the repo root for every package.
