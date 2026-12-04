# G2: data

**Concepts:** K13 · K16 · K17 · K22 · K37. Glossary: [README.md](README.md).

**What this gate built.** A local MongoDB 8.2 started from one compose file, plus a second, empty instance for tests. The seed script was rebuilt on the modern driver and loaded the 16 sample gifts. Two category typos in the data were fixed first (ruling D-07).

## Read-along tour

### K37 docker compose

1. **Open** [`/compose.yaml`](../../compose.yaml). **Look at** the two services. `mongo` uses the image `mongo:8.2.12`, publishes port 27017 and keeps its files in the named volume `mongo-data`, so data survives a restart. `mongo-test` sits behind `profiles: ["test"]` (it starts only when asked), listens on 27018 and keeps its files in memory (`tmpfs`), so every start is empty.
2. **Look at** `${MONGO_INITDB_ROOT_PASSWORD:?set it in .env}`. Compose fills it from the root `.env` and refuses to start if it's missing.
3. **C#/.NET twin:** roughly a .NET Aspire AppHost declaring a MongoDB resource; or the `docker-compose.yml` Visual Studio generates for a solution.

### K13 Document model

1. **Open** [`/giftlink-backend/util/import-mongo/gifts.json`](../../giftlink-backend/util/import-mongo/gifts.json). **Look at** one entry: a plain JSON object with `name`, `category`, `age_years` and so on.
2. **What it does:** MongoDB stores each gift as one such *document* in the `gifts` *collection* of the `giftdb` *database*. Nothing forces every document to have the same fields; there's no table definition and no migration.
3. **C#/.NET twin:** a database → collection → document ≈ a database → table → row, minus the schema and the EF migrations.

### K16 Seeding and mongosh

1. **Open** [`/giftlink-backend/util/import-mongo/index.js`](../../giftlink-backend/util/import-mongo/index.js). **Look at** `loadData()`: it connects, counts the documents, inserts all 16 with `insertMany` only if the count is 0, and always closes the connection in `finally`.
2. **Look at** the last lines: `if (import.meta.main)` runs the load only when you start this file directly (`npm start`), not when the API imports it.
3. **Open** [`/docs/evidence/mongosh_validation.txt`](../evidence/mongosh_validation.txt): mongosh, the database shell, listing the four databases, the collection and the count of 16.
4. **C#/.NET twin:** EF Core seed data (`HasData`) or a startup seeder; mongosh ≈ the `sqlite3` CLI or SQL Server Management Studio's query window.

### K17 `_id` vs the app's `id`

1. **In** [`mongosh_validation.txt`](../evidence/mongosh_validation.txt), **look at** gift 429: it has `_id: ObjectId('…')`, added by MongoDB on insert, and `id: '429'`, which came from the data file.
2. **What it does:** `_id` is the database's own key, unique and generated. The course's API looks gifts up by the string `id` (`/api/gifts/429`), so both exist side by side.
3. **C#/.NET twin:** a surrogate key (an identity column) next to a business key (an order number).

### K22 Secrets hygiene

1. **Open** [`/.env.sample`](../../.env.sample): placeholders only. The real `.env` files hold a random 48-character password and a random 96-character token secret, generated on this machine and never printed or committed.
2. **Look at** how the evidence file starts: `mongosh "$MONGO_URL"`. The URL, which contains the password, was passed from `.env` and never written out.
3. **C#/.NET twin:** `dotnet user-secrets`; never a password in `appsettings.json`.

## Try it

```bash
cd ~/dev/ibm_fsjs_c11_giftlink && docker-compose ps && cd giftlink-backend/util/import-mongo && npm start
```

The second run prints `Gifts already exists in DB`: the script only seeds an empty collection.

## Questions this doc answers

- How does one file start a database, and why are there two instances?
- What's a document and a collection, and what's missing compared with a SQL table?
- Why does the seed script not insert the gifts twice?
- Why does each gift have both `_id` and `id`, and which one does the API use?
- Where's the database password, and how does the evidence avoid showing it?
