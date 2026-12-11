// db.js: one MongoDB connection for the whole API.
import { MongoClient } from 'mongodb';

const dbName = 'giftdb';

let client = null;
let dbPromise = null;

// The first call opens the client (a pool of connections); every later call,
// from any request, gets the same database handle back. Keeping the promise
// rather than the result means two requests arriving at the same moment still
// share one client.
export default function connectToDatabase() {
  if (!dbPromise) {
    client = new MongoClient(process.env.MONGO_URL);
    dbPromise = client
      .connect()
      .then(async () => {
        const db = client.db(dbName);
        await db.collection('users').createIndex({ email: 1 }, { unique: true });
        return db;
      })
      .catch((error) => {
        dbPromise = null; // let the next call try again
        throw error;
      });
  }
  return dbPromise;
}

// Used by the tests (and a clean shutdown) to release the pool.
export async function closeDatabase() {
  if (client) {
    await client.close();
  }
  client = null;
  dbPromise = null;
}
