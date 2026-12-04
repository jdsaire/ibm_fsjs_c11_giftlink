# G3: gifts and search

**Concepts:** K01 · K06 · K07 · K08 · K09 · K10 · K12 · K14 · K15 · K34. Glossary: [README.md](README.md).

**What this gate built.** The API itself: `app.js`, the database connection, the gift routes and the search route, rebuilt on Express 5 with ES modules, plus the first automated tests. It serves the course's three calls: all gifts, one gift, search.

## Read-along tour

### K01 Node.js runtime and the event loop

1. **Open** [`/giftlink-backend/routes/giftRoutes.js`](../../giftlink-backend/routes/giftRoutes.js). **Look at** `await db.collection('gifts').find({}).toArray()`.
2. **What it does:** the database call is handed off; while MongoDB works, Node's single main thread serves other requests. When the answer arrives, the function resumes after the `await`.
3. **C#/.NET twin:** `await` on an EF Core query in Kestrel frees the thread the same way. Node just has one main thread instead of a pool.

### K06 Express app and the middleware pipeline

1. **Open** [`/giftlink-backend/app.js`](../../giftlink-backend/app.js). **Look at** the `app.use(...)` lines, top to bottom: `cors()`, `express.json()`, `pinoHttp(...)`, the two routers, then the error handler last.
2. **What it does:** every request walks that chain in order. Each step can act on it and pass it on, or answer it.
3. **C#/.NET twin:** `app.UseCors()`, `app.UseRouting()`, `app.UseExceptionHandler()` in `Program.cs`: same idea, same importance of order.

### K07 Router and route parameters

1. **In** `app.js`, **look at** `app.use('/api/gifts', giftRoutes)`. **In** `giftRoutes.js`, **look at** `router.get('/:id', …)` and `req.params.id`.
2. **What it does:** the router owns everything under `/api/gifts`; `/:id` captures the last part of the URL, so `/api/gifts/424` gives `req.params.id === '424'`.
3. **C#/.NET twin:** `var gifts = app.MapGroup("/api/gifts"); gifts.MapGet("/{id}", …)`.

### K08 async handlers and Express 5 errors

1. **In** `giftRoutes.js`, **notice** there's no `try/catch` (the course template had one in every route). **In** `app.js`, **look at** the last `app.use((err, req, res, _next) => …)`.
2. **What it does:** in Express 5, if an `async` handler throws or an `await` fails, the error goes straight to that four-argument handler, which logs it and answers 500.
3. **C#/.NET twin:** `async Task<IResult>` endpoints plus `app.UseExceptionHandler()`.

### K09 CORS

1. **In** `app.js`, **look at** `app.use(cors())`. **In** [`/docs/evidence/mainpage.txt`](../evidence/mainpage.txt) you won't see it, but the server log shows `access-control-allow-origin: *` on each response.
2. **What it does:** the front end will run on port 9000 and call the API on 3060, a different *origin*. Browsers block that unless the API says it's allowed. The course template wrote `app.use("*", cors())`; Express 5 no longer accepts a bare `*` path, and `app.use(cors())` already covers every path.
3. **C#/.NET twin:** `builder.Services.AddCors(...)` + `app.UseCors()`.

### K10 Structured logging (pino)

1. **Open** [`/giftlink-backend/logger.js`](../../giftlink-backend/logger.js). **Look at** the three branches: pretty output while developing, JSON lines in production, silent in tests.
2. **In** `app.js`, **look at** `pinoHttp({ logger })`: one log entry per request, with method, URL, status and response time.
3. **C#/.NET twin:** Serilog with `UseSerilogRequestLogging()`.

### K12 REST status codes and JSON

1. **In** `giftRoutes.js`: `res.json(gifts)` sends **200** with JSON; `res.status(404).send('Gift not found')`; `res.status(201)` after a POST creates a gift.
2. **In** [`searchRoutes.js`](../../giftlink-backend/routes/searchRoutes.js): `res.status(400)` when `age_years` isn't a number.
3. **C#/.NET twin:** `Results.Ok(...)`, `Results.NotFound()`, `Results.Created(...)`, `Results.BadRequest(...)`.

### K14 MongoClient and connection reuse

1. **Open** [`/giftlink-backend/models/db.js`](../../giftlink-backend/models/db.js). **Look at** `dbPromise`: the first call creates the client and connects; every later call returns the same promise, so all requests share one pool of connections.
2. **Why a promise and not the result:** two requests arriving at the very same moment both see "not connected yet". Sharing the pending promise means they still share one client.
3. **C#/.NET twin:** registering `IMongoClient` as a singleton in DI.

### K15 Queries and filters

1. **In** `searchRoutes.js`, **look at** how `query` is built: only the filters given are added. `name` becomes a case-insensitive partial match; `age_years` becomes `{ $lte: 6 }` ("less than or equal").
2. **Run** the course's search: `/api/search?name=&age_years=6&category=Office&condition=Older` builds `{ category: 'Office', condition: 'Older', age_years: { $lte: 6 } }` and returns the 3 gifts in [`search_item.txt`](../evidence/search_item.txt). The blank `name` adds nothing.
3. **C#/.NET twin:** `gifts.Where(g => g.Category == "Office" && g.Condition == "Older" && g.AgeYears <= 6)`.

### K34 API tests (supertest)

1. **Open** [`/giftlink-backend/test/gifts.test.js`](../../giftlink-backend/test/gifts.test.js). **Look at** `request(app).get('/api/gifts/424')`: supertest sends a real HTTP request to the app in memory, without opening port 3060.
2. **Open** [`/giftlink-backend/test/helpers.js`](../../giftlink-backend/test/helpers.js): it points the app at the throwaway database on port 27018 and reloads the 16 gifts before each file, so tests never touch your dev data.
3. **C#/.NET twin:** `WebApplicationFactory<Program>` + `HttpClient` in an xUnit test, against a test database.

## Try it

```bash
cd ~/dev/ibm_fsjs_c11_giftlink/giftlink-backend && npm test
```

Then open http://127.0.0.1:3060/api/gifts/424 in a browser while `npm start` is running.

## Questions this doc answers

- How does one thread serve many requests while waiting on the database?
- In what order does a request pass through the app, and why does order matter?
- Where did the `try/catch` blocks go, and what catches errors now?
- Why does the API need CORS at all, and what changed from the course's `"*"`?
- Why does `db.js` keep a promise instead of a connection?
- Which status code does each route send, and when?
- How do the tests call the API without a running server, and why can't they damage the dev data?
