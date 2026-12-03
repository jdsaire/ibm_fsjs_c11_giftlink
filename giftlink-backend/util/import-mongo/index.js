// Loads the 16 sample gifts into giftdb.gifts, once.
// Run it directly with `npm start` in this folder; the API also imports loadData()
// and calls it at start-up so a fresh database is never empty.
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { MongoClient } from 'mongodb';

// Reads this folder's .env. A value already set (for example by the API) wins.
dotenv.config({ path: fileURLToPath(new URL('.env', import.meta.url)), quiet: true });

const dbName = 'giftdb';
const collectionName = 'gifts';
const dataFile = new URL(process.env.DATASRC ?? 'gifts.json', import.meta.url);

export async function loadData(url = process.env.MONGO_URL) {
  // The data file wraps the array of gifts in a "docs" property.
  const { docs } = JSON.parse(await readFile(dataFile, 'utf8'));
  const client = new MongoClient(url);

  try {
    await client.connect();
    console.log('Connected successfully to server');

    // The database and the collection are created on first insert.
    const collection = client.db(dbName).collection(collectionName);
    const existing = await collection.countDocuments();

    if (existing === 0) {
      const result = await collection.insertMany(docs);
      console.log('Inserted documents:', result.insertedCount);
      return result.insertedCount;
    }

    console.log('Gifts already exists in DB');
    return 0;
  } finally {
    await client.close();
  }
}

// Runs only when this file is started directly, not when the API imports it.
if (import.meta.main) {
  await loadData();
}
