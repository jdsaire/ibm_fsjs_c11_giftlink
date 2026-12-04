// API tests for the sentiment service. No database is involved.
// Each sentence was scored before it was picked, so it sits well inside its band:
//   "This lamp is wonderful and works great"          → 1.0    positive
//   "The table is made of wood"                       → 0      neutral
//   "The table is broken and the drawer is terrible"  → -0.444 negative
import { test } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';

import { app, labelFor } from '../index.js';

const score = (body) => request(app).post('/sentiment').send(body);

test('a positive sentence scores above 0.33 and is labelled positive', async () => {
  const res = await score({ sentence: 'This lamp is wonderful and works great' });
  assert.equal(res.status, 200);
  assert.ok(res.body.sentimentScore > 0.33);
  assert.equal(res.body.sentiment, 'positive');
});

test('a neutral sentence scores between 0 and 0.33 and is labelled neutral', async () => {
  const res = await score({ sentence: 'The table is made of wood' });
  assert.equal(res.status, 200);
  assert.equal(res.body.sentimentScore, 0);
  assert.equal(res.body.sentiment, 'neutral');
});

test('a negative sentence scores below 0 and is labelled negative', async () => {
  const res = await score({ sentence: 'The table is broken and the drawer is terrible' });
  assert.equal(res.status, 200);
  assert.ok(res.body.sentimentScore < 0);
  assert.equal(res.body.sentiment, 'negative');
});

test('the course form, ?sentence= in the URL, still works', async () => {
  const res = await request(app)
    .post('/sentiment')
    .query({ sentence: 'This lamp is wonderful and works great' });
  assert.equal(res.status, 200);
  assert.equal(res.body.sentiment, 'positive');
});

test('a missing sentence returns 400', async () => {
  const res = await score({});
  assert.equal(res.status, 400);
  assert.deepEqual(res.body, { error: 'No sentence provided' });
});

test('a blank sentence returns 400', async () => {
  const res = await score({ sentence: '   ' });
  assert.equal(res.status, 400);
});

test('the band edges follow the course rule', () => {
  assert.equal(labelFor(-0.01), 'negative');
  assert.equal(labelFor(0), 'neutral');
  assert.equal(labelFor(0.33), 'neutral');
  assert.equal(labelFor(0.34), 'positive');
});
