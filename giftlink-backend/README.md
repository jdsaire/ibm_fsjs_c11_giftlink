# giftlink-backend

The GiftLink API: Express 5 on Node 26, backed by MongoDB. It listens on port **3060**.

| Route | What it does |
|---|---|
| `GET /api/gifts` | Every gift |
| `GET /api/gifts/:id` | One gift by its `id`; 404 `Gift not found` |
| `POST /api/gifts` | Adds a gift; requires Bearer token and schema-checked fields ([#20](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/issues/20)) |
| `POST /api/gifts/:id/comments` | Adds an authenticated comment with author and timestamp ([#9](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/issues/9)) |
| `GET /api/search` | Filters by `name` (partial), `category`, `condition`, `age_years` (up to) |
| `POST /api/auth/register` | Creates an account (unique email, min 8-char password, rate-limited) and returns a login token |
| `POST /api/auth/login` | Returns a login token, first name, and email; 401 on failure; rate-limited after 10 failures |
| `PUT /api/auth/update` | Changes the first name of the user the Bearer token names |

- **Run:** `npm start` (needs this folder's `.env`, copied from `.env.sample`, and the database from `compose.yaml` at the repo root). `npm run dev` restarts on file changes.
- **Test:** `npm test`. The tests use the throwaway database on port 27018 (`docker compose --profile test up -d mongo-test`), never the dev data.
- **Folders:** [`models/`](models/) the database connection and indexes · [`routes/`](routes/) the endpoints · [`middleware/`](middleware/) the login-token check · [`test/`](test/) the API tests · [`util/`](util/) the seed script.
- How each part works, file by file: [docs/learn/](../docs/learn/README.md).
