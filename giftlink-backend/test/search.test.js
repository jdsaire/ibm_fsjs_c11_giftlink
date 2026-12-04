import './helpers.js';
import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';

import { app } from '../app.js';
import connectToDatabase, { closeDatabase } from '../models/db.js';
import { resetGifts } from './helpers.js';

const names = (res) => res.body.map((gift) => gift.name).sort();

describe('GET /api/search', () => {
  before(async () => resetGifts(await connectToDatabase()));
  after(closeDatabase);

  it('finds the three Office gifts in Older condition up to 6 years (the course example)', async () => {
    const res = await request(app).get(
      '/api/search?name=&age_years=6&category=Office&condition=Older'
    );
    assert.equal(res.status, 200);
    assert.deepEqual(names(res), ['Curtain', 'Filing Cabinet', 'Office Desk']);
  });

  it('does not filter on a blank name', async () => {
    const res = await request(app).get('/api/search?name=%20%20');
    assert.equal(res.body.length, 16);
  });

  it('matches part of a name, ignoring case', async () => {
    const res = await request(app).get('/api/search?name=BOOK');
    assert.deepEqual(names(res), ['Bookshelf', 'Bookshelf', 'Bookshelf']);
  });

  it('filters by category alone', async () => {
    const res = await request(app).get('/api/search?category=Living%20Room');
    assert.equal(res.body.length, 5);
  });

  it('treats age_years as a maximum', async () => {
    const res = await request(app).get('/api/search?age_years=1');
    assert.ok(res.body.length > 0);
    assert.ok(res.body.every((gift) => gift.age_years <= 1));
  });

  it('rejects an age that is not a number', async () => {
    const res = await request(app).get('/api/search?age_years=old');
    assert.equal(res.status, 400);
  });

  it('searches for regex characters literally instead of failing', async () => {
    const res = await request(app).get('/api/search?name=(');
    assert.equal(res.status, 200);
    assert.deepEqual(res.body, []);
  });
});
