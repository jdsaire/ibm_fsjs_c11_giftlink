import './helpers.js';
import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import request from 'supertest';

import { app } from '../app.js';
import connectToDatabase, { closeDatabase } from '../models/db.js';
import { clearUsers, resetGifts } from './helpers.js';

const testMember = {
  firstName: 'Ada',
  lastName: 'Lovelace',
  email: 'gifts-tester@example.com',
  password: 'analytical-engine',
};

describe('GET /api/gifts', () => {
  let token;

  before(async () => {
    const db = await connectToDatabase();
    await resetGifts(db);
    await clearUsers(db);
    const res = await request(app).post('/api/auth/register').send(testMember);
    token = res.body.authtoken;
  });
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
      .set('Authorization', `Bearer ${token}`)
      .send({ id: '999', name: 'Test Lamp', category: 'Bedroom', condition: 'New' });
    assert.equal(res.status, 201);
    assert.equal(res.body.name, 'Test Lamp');
    assert.ok(res.body._id);

    const list = await request(app).get('/api/gifts');
    assert.equal(list.body.length, 17);
  });
});

describe('POST /api/gifts security and comments (#20, #9)', () => {
  let token;
  let userId;

  before(async () => {
    const db = await connectToDatabase();
    await resetGifts(db);
    await clearUsers(db);
    const res = await request(app).post('/api/auth/register').send(testMember);
    token = res.body.authtoken;
    userId = jwt.decode(token).user.id;
  });
  after(closeDatabase);

  it('rejects POST /api/gifts without a token (401) and leaves 16 gifts (#20)', async () => {
    const res = await request(app)
      .post('/api/gifts')
      .send({ name: 'Unauth Lamp', category: 'Bedroom', condition: 'New' });
    assert.equal(res.status, 401);

    const list = await request(app).get('/api/gifts');
    assert.equal(list.body.length, 16);
  });

  it('rejects POST /api/gifts with invalid fields (400) (#20)', async () => {
    const res = await request(app)
      .post('/api/gifts')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: '', category: 'InvalidRoom', condition: 'Broken' });
    assert.equal(res.status, 400);
    const fields = res.body.errors.map((e) => e.path).sort();
    assert.deepEqual(fields, ['category', 'condition', 'name']);
  });

  it('records posted_by from the verified Bearer token (#20)', async () => {
    const res = await request(app)
      .post('/api/gifts')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Reading Chair',
        category: 'Living Room',
        condition: 'Like New',
        age_years: 2,
        posted_by: 'spoofed-user',
      });
    assert.equal(res.status, 201);
    assert.equal(res.body.posted_by, userId);
  });

  it('rejects POST /api/gifts/:id/comments without a token (401) (#9)', async () => {
    const res = await request(app)
      .post('/api/gifts/424/comments')
      .send({ comment: 'Interested!' });
    assert.equal(res.status, 401);
  });

  it('rejects a blank comment with 400 (#9)', async () => {
    const res = await request(app)
      .post('/api/gifts/424/comments')
      .set('Authorization', `Bearer ${token}`)
      .send({ comment: '   ' });
    assert.equal(res.status, 400);
    assert.equal(res.body.errors[0].path, 'comment');
  });

  it('returns 404 when commenting on an unknown gift (#9)', async () => {
    const res = await request(app)
      .post('/api/gifts/unknown-id/comments')
      .set('Authorization', `Bearer ${token}`)
      .send({ comment: 'Still available?' });
    assert.equal(res.status, 404);
    assert.equal(res.text, 'Gift not found');
  });

  it('persists an authenticated comment with author and timestamp (#9)', async () => {
    const res = await request(app)
      .post('/api/gifts/424/comments')
      .set('Authorization', `Bearer ${token}`)
      .send({ comment: 'Would love to pick this up this weekend.' });
    assert.equal(res.status, 201);
    assert.equal(res.body.author, 'Ada Lovelace');
    assert.equal(res.body.comment, 'Would love to pick this up this weekend.');
    assert.ok(res.body.createdAt);

    const detail = await request(app).get('/api/gifts/424');
    assert.equal(detail.status, 200);
    assert.ok(Array.isArray(detail.body.comments));
    assert.equal(detail.body.comments.at(-1).comment, 'Would love to pick this up this weekend.');
  });
});

describe('GET /', () => {
  it('answers with the server banner', async () => {
    const res = await request(app).get('/');
    assert.equal(res.status, 200);
    assert.equal(res.text, 'Inside the server');
  });
});
