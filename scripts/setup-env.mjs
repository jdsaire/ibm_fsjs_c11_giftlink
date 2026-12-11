// Generates local git-ignored .env files from .env.sample when absent.
import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const sharedPassword = randomBytes(24).toString('hex');
const sharedJwtSecret = randomBytes(48).toString('hex');

const targets = [
  {
    sample: '.env.sample',
    target: '.env',
    transform: (content) => content.replaceAll('change_me', sharedPassword),
  },
  {
    sample: 'giftlink-backend/.env.sample',
    target: 'giftlink-backend/.env',
    transform: (content) =>
      content
        .replace('JWT_SECRET=change_me_to_a_long_random_string', `JWT_SECRET=${sharedJwtSecret}`)
        .replaceAll('change_me', sharedPassword)
        .replaceAll('localhost:27017', '127.0.0.1:27017/?authSource=admin')
        .replaceAll('localhost:27018', '127.0.0.1:27018/?authSource=admin'),
  },
  {
    sample: 'giftlink-backend/util/import-mongo/.env.sample',
    target: 'giftlink-backend/util/import-mongo/.env',
    transform: (content) =>
      content
        .replaceAll('change_me', sharedPassword)
        .replaceAll('localhost:27017', '127.0.0.1:27017/?authSource=admin'),
  },
  {
    sample: 'giftlink-frontend/.env.sample',
    target: 'giftlink-frontend/.env',
    transform: (content) => content,
  },
];

for (const entry of targets) {
  const targetPath = resolve(root, entry.target);
  if (existsSync(targetPath)) {
    console.log(`kept existing ${entry.target}`);
    continue;
  }
  const samplePath = resolve(root, entry.sample);
  const raw = readFileSync(samplePath, 'utf8');
  writeFileSync(targetPath, entry.transform(raw), 'utf8');
  console.log(`created ${entry.target}`);
}
