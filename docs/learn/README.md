# Learning docs: index and glossary

Each build step (a "gate") has one learning doc. Every concept has an id (K01…) that stays the same across the repo and the course notes. The right-hand column says where to read about it.

| id | Concept | In one sentence | C#/.NET twin | Read it in |
|---|---|---|---|---|
| K01 | Node.js runtime + event loop | Node runs JavaScript outside the browser on one main thread that hands slow work off and picks up the result later. | .NET runtime + Kestrel's async I/O | [G3](G3-gifts-and-search.md#k01-nodejs-runtime-and-the-event-loop) |
| K02 | npm, `package.json`, lockfile | `package.json` lists dependencies and scripts; `package-lock.json` freezes the exact versions. | `.csproj` PackageReference + `packages.lock.json` | [G1](G1-repo-and-backlog.md#k02-npm-packagejson-and-the-lockfile) |
| K03 | ES modules | `import`/`export` share code between files; `require` is the older form being replaced. | `using` + `public` types | [G1](G1-repo-and-backlog.md#k03-es-modules) |
| K04 | Environment config | Secrets and URLs live in environment variables (a git-ignored `.env`), never in code. | `appsettings.json` + user-secrets | [G1](G1-repo-and-backlog.md#k04-environment-config) |
| K05 | Version pinning | The repo states which Node version it needs, and refuses to run on another. | `global.json` | [G1](G1-repo-and-backlog.md#k05-version-pinning) |
| K06 | Express app + middleware | A request walks a chain of functions: logging → CORS → JSON body → routes → errors. | ASP.NET Core middleware | [G3](G3-gifts-and-search.md#k06-express-app-and-the-middleware-pipeline) |
| K07 | Router + route params | A router groups endpoints under a prefix; `:id` captures part of the URL. | `MapGroup` + `{id}` | [G3](G3-gifts-and-search.md#k07-router-and-route-parameters) |
| K08 | async handlers + Express 5 errors | A thrown error in an `async` handler reaches the error middleware by itself. | `async Task<IResult>` + exception middleware | [G3](G3-gifts-and-search.md#k08-async-handlers-and-express-5-errors) |
| K09 | CORS | The API says which other origins a browser may call it from. | `AddCors` / `UseCors` | [G3](G3-gifts-and-search.md#k09-cors) |
| K10 | Structured logging (pino) | Logs are JSON lines with levels; an HTTP logger records each request. | Serilog + request logging | [G3](G3-gifts-and-search.md#k10-structured-logging-pino) |
| K11 | Input validation | Rules on the request body run before the handler; failures return 400. | DataAnnotations / FluentValidation | [G5](G5-auth.md#k11-input-validation) |
| K12 | REST status codes + JSON | 200, 201, 400, 401, 404, 500, with JSON bodies. | `Results.Ok/NotFound/BadRequest` | [G3](G3-gifts-and-search.md#k12-rest-status-codes-and-json) |
| K13 | Document model | MongoDB stores JSON-like documents in collections, with no fixed schema. | Tables and rows, minus schema and migrations | [G2](G2-data.md#k13-document-model) |
| K14 | MongoClient + connection reuse | One client opens a connection pool at start-up and every request reuses it. | Singleton `IMongoClient` | [G3](G3-gifts-and-search.md#k14-mongoclient-and-connection-reuse) |
| K15 | Queries and filters | A filter object describes what to match. | LINQ `Where` | [G3](G3-gifts-and-search.md#k15-queries-and-filters) |
| K16 | Seeding + mongosh | A script inserts the sample data; mongosh is the database shell. | EF seed data + `sqlite3` CLI | [G2](G2-data.md#k16-seeding-and-mongosh) |
| K17 | `_id` vs app `id` | MongoDB adds its own `_id`; the gifts also carry a string `id` the API looks up by. | Surrogate vs business key | [G2](G2-data.md#k17-_id-vs-the-apps-id) |
| K18 | Password hashing | Only a slow salted hash of the password is stored. | Identity `PasswordHasher` | [G5](G5-auth.md#k18-password-hashing) |
| K19 | JWT | A signed token carries the user id and an expiry. | `AddJwtBearer()` | [G5](G5-auth.md#k19-jwt) |
| K20 | Bearer header + auth middleware | The client sends `Authorization: Bearer <token>`; middleware checks it. | `[Authorize]` | [G5](G5-auth.md#k20-bearer-header-and-auth-middleware) |
| K22 | Secrets hygiene | `.env` is git-ignored and secrets are long and random. | user-secrets | [G2](G2-data.md#k22-secrets-hygiene), [G5](G5-auth.md#k22-secrets-hygiene-the-token-half) |
| K23 | Lexicon sentiment | Words are looked up in a scored list (AFINN) and averaged. No machine-learning model. | A rules-based scorer | [G4](G4-sentiment.md#k23-lexicon-sentiment) |
| K24 | Microservice boundary | Sentiment runs as its own small service on its own port. | A separate minimal-API project | [G4](G4-sentiment.md#k24-microservice-boundary) |
| K33 | ESLint (flat config) | A linter reads code for errors before it runs. | Roslyn analyzers + `.editorconfig` | [G1](G1-repo-and-backlog.md#k33-eslint-flat-config) |
| K34 | API tests (supertest) | Tests fire real HTTP requests at the app against a throwaway database. | `WebApplicationFactory` + xUnit | [G3](G3-gifts-and-search.md#k34-api-tests-supertest) |
| K37 | docker compose | One file starts several containers together. | .NET Aspire AppHost, roughly | [G2](G2-data.md#k37-docker-compose) |
| K41 | User stories + Gherkin | "As a / I need / So that" plus Given/When/Then, triaged with labels. | Your Agile practice | [G1](G1-repo-and-backlog.md#k41-user-stories-and-gherkin) |

## Learning docs

1. [G1: repo and backlog](G1-repo-and-backlog.md)
2. [G2: data](G2-data.md)
3. [G3: gifts and search](G3-gifts-and-search.md)
4. [G4: sentiment](G4-sentiment.md)
5. [G5: accounts](G5-auth.md)
