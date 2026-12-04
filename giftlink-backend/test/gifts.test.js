import './helpers.js';
import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';

import { app } from '../app.js';
import connectToDatabase, { closeDatabase } from '../models/db.js';
import { resetGifts } from './helpers.js';

describe('GET /api/gifts', () => {
  before(async () => resetGifts(await connectToDatabase()));
  after(closeDatabase);

  it('returns all 16 gifts as JSON', async () => {
    const res = await request(app).get('/api/gifts');
    assert.equal(res.status, 200);
    assert.match(res.headers['content-type'], /json/);
    assert.equal(res.body.length, 16);
  });

  it('returns one gift by its id', async () => {
    const res = await request(app).get('/api/gifts/424');
    assert.equal(res.status, 200);
    assert.equal(res.body.id, '424');
    assert.equal(res.body.name, 'Dining Table');
  });

  it('answers 404 for an id that does not exist', async () => {
    const res = await request(app).get('/api/gifts/999');
    assert.equal(res.status, 404);
    assert.equal(res.text, 'Gift not found');
  });

  it('adds a gift and returns it with its new _id', async () => {
    const res = await request(app)
      .post('/api/gifts')
      .send({ id: '999', name: 'Test Lamp', category: 'Bedroom', condition: 'New' });
    assert.equal(res.status, 201);
    assert.equal(res.body.name, 'Test Lamp');
    assert.ok(res.body._id);

    const list = await request(app).get('/api/gifts');
    assert.equal(list.body.length, 17);
  });
});

describe('GET /', () => {
  it('answers with the server banner', async () => {
    const res = await request(app).get('/');
    assert.equal(res.status, 200);
    assert.equal(res.text, 'Inside the server');
  });
});
