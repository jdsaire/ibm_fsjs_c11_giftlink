// Shared test setup. Imported first by every test file, before the app.
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { resetAuthRateLimiters } from '../routes/authRoutes.js';

dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)), quiet: true });

if (!process.env.MONGO_TEST_URL) {
  throw new Error(
    'MONGO_TEST_URL is not set. Add it to giftlink-backend/.env and start the test ' +
      'database: docker-compose --profile test up -d mongo-test'
  );
}

// Point the app at the throwaway test database (port 27018), never the dev one.
process.env.NODE_ENV = 'test';
process.env.MONGO_URL = process.env.MONGO_TEST_URL;

const giftsFile = new URL('../util/import-mongo/gifts.json', import.meta.url);

// Puts the 16 sample gifts back, so each test file starts from the same data.
export async function resetGifts(db) {
  const { docs } = JSON.parse(await readFile(giftsFile, 'utf8'));
  await db.collection('gifts').deleteMany({});
  await db.collection('gifts').insertMany(docs);
}

export async function clearUsers(db) {
  await db.collection('users').deleteMany({});
  resetAuthRateLimiters();
}
