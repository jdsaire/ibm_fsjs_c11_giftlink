# import-mongo

The seed script: it loads the 16 sample gifts in [`gifts.json`](gifts.json) into the `gifts` collection of the `giftdb` database, and does nothing if the collection already holds data.

- Run it on its own with `npm start` here (needs this folder's `.env`, copied from `.env.sample`).
- The API imports its `loadData()` function and calls it at start-up.
