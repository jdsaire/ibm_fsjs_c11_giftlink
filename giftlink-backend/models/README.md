# models

- [`db.js`](db.js) opens one MongoDB client for the whole API (database `giftdb`), ensures the unique `users.email` index, and hands the same connection to every request. `closeDatabase()` releases it, for the tests and a clean shutdown.
