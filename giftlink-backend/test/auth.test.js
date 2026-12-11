import './helpers.js';
import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import request from 'supertest';

import { app } from '../app.js';
import connectToDatabase, { closeDatabase } from '../models/db.js';
import { clearUsers } from './helpers.js';

const ada = { firstName: 'Ada', lastName: 'Lovelace', email: 'ada@example.com', password: 'analytical-engine' };

describe('POST /api/auth/register', () => {
  before(async () => clearUsers(await connectToDatabase()));
  after(closeDatabase);

  it('creates the user and returns a token carrying the user id', async () => {
    const res = await request(app).post('/api/auth/register').send(ada);
    assert.equal(res.status, 200);
    assert.equal(res.body.email, ada.email);
    const payload = jwt.verify(res.body.authtoken, process.env.JWT_SECRET);
    assert.match(payload.user.id, /^[0-9a-f]{24}$/);
    assert.equal(payload.exp - payload.iat, 3600); // one hour (D-04)
  });

  it('stores a bcrypt hash, never the password', async () => {
    const db = await connectToDatabase();
    const user = await db.collection('users').findOne({ email: ada.email });
    assert.notEqual(user.password, ada.password);
    assert.match(user.password, /^\$2[aby]\$10\$/);
    assert.ok(user.createdAt instanceof Date);
  });

  it('refuses a second account with the same email', async () => {
    const res = await request(app).post('/api/auth/register').send(ada);
    assert.equal(res.status, 400);
    assert.deepEqual(res.body, { error: 'Email id already exists' });
  });

  it('rejects a missing name and a malformed email with 400 and the failed fields', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ firstName: ' ', lastName: 'X', email: 'not-an-email', password: 'valid-password-1' });
    assert.equal(res.status, 400);
    const fields = res.body.errors.map((e) => e.path).sort();
    assert.deepEqual(fields, ['email', 'firstName']);
  });
});

describe('POST /api/auth/login', () => {
  before(async () => {
    await clearUsers(await connectToDatabase());
    await request(app).post('/api/auth/register').send(ada);
  });
  after(closeDatabase);

  it('logs in and returns a token, the first name and the email', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: ada.email, password: ada.password });
    assert.equal(res.status, 200);
    assert.equal(res.body.userName, 'Ada');
    assert.equal(res.body.userEmail, ada.email);
    assert.ok(jwt.verify(res.body.authtoken, process.env.JWT_SECRET).user.id);
  });

  it('answers 401 with the shared message for a wrong password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: ada.email, password: 'wrong' });
    assert.equal(res.status, 401);
    assert.deepEqual(res.body, { error: 'Invalid email or password' });
  });

  it('answers an unknown email exactly as a wrong password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody@example.com', password: 'x' });
    assert.equal(res.status, 401);
    assert.deepEqual(res.body, { error: 'Invalid email or password' });
  });

  it('rejects a missing password with 400', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: ada.email });
    assert.equal(res.status, 400);
    assert.equal(res.body.errors[0].path, 'password');
  });
});

describe('PUT /api/auth/update', () => {
  let token;

  before(async () => {
    await clearUsers(await connectToDatabase());
    const res = await request(app).post('/api/auth/register').send(ada);
    token = res.body.authtoken;
  });
  after(closeDatabase);

  const update = (body, auth) => {
    const req = request(app).put('/api/auth/update').send(body);
    return auth ? req.set('Authorization', auth) : req;
  };

  it('renames the user the token names and returns a new token', async () => {
    const res = await update({ name: 'Augusta' }, `Bearer ${token}`);
    assert.equal(res.status, 200);
    assert.ok(jwt.verify(res.body.authtoken, process.env.JWT_SECRET).user.id);

    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: ada.email, password: ada.password });
    assert.equal(login.body.userName, 'Augusta');
  });

  it('ignores the course email header: no token, no update', async () => {
    const res = await update({ name: 'Mallory' }).set('email', ada.email);
    assert.equal(res.status, 401);
    assert.deepEqual(res.body, { error: 'Login required' });
  });

  it('refuses a token signed with another secret', async () => {
    const forged = jwt.sign({ user: { id: '0'.repeat(24) } }, 'not-the-secret');
    const res = await update({ name: 'Mallory' }, `Bearer ${forged}`);
    assert.equal(res.status, 401);
    assert.deepEqual(res.body, { error: 'Invalid or expired token' });
  });

  it('refuses an expired token', async () => {
    const id = jwt.decode(token).user.id;
    const expired = jwt.sign({ user: { id } }, process.env.JWT_SECRET, { expiresIn: -10 });
    const res = await update({ name: 'Mallory' }, `Bearer ${expired}`);
    assert.equal(res.status, 401);
  });

  it('rejects a blank name with 400', async () => {
    const res = await update({ name: '  ' }, `Bearer ${token}`);
    assert.equal(res.status, 400);
    assert.equal(res.body.errors[0].path, 'name');
  });

  it('answers 404 when the token names a user that no longer exists', async () => {
    const ghost = jwt.sign({ user: { id: 'f'.repeat(24) } }, process.env.JWT_SECRET, { expiresIn: '1h' });
    const res = await update({ name: 'Ghost' }, `Bearer ${ghost}`);
    assert.equal(res.status, 404);
    assert.deepEqual(res.body, { error: 'User not found' });
  });
});

describe('S2 auth hardening (#19 password length, #18 unique index, #17 rate limiting)', () => {
  before(async () => clearUsers(await connectToDatabase()));
  after(async () => {
    await clearUsers(await connectToDatabase());
    await closeDatabase();
  });

  it('rejects a password shorter than 8 characters with 400 naming password (#19)', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...ada, email: 'short@example.com', password: 'short' });
    assert.equal(res.status, 400);
    assert.equal(res.body.errors[0].path, 'password');
  });

  it('enforces unique account emails under concurrent registrations (#18)', async () => {
    await clearUsers(await connectToDatabase());
    const raceUser = { ...ada, email: 'race@example.com' };
    const [first, second] = await Promise.all([
      request(app).post('/api/auth/register').send(raceUser),
      request(app).post('/api/auth/register').send(raceUser),
    ]);
    const statuses = [first.status, second.status].sort((a, b) => a - b);
    assert.deepEqual(statuses, [200, 400]);

    const db = await connectToDatabase();
    const count = await db.collection('users').countDocuments({ email: raceUser.email });
    assert.equal(count, 1);
  });

  it('rate-limits failed login attempts with 429 after 10 attempts (#17)', async () => {
    await clearUsers(await connectToDatabase());
    await request(app).post('/api/auth/register').send(ada);

    for (let i = 0; i < 10; i += 1) {
      const attempt = await request(app)
        .post('/api/auth/login')
        .send({ email: ada.email, password: 'wrong-password' });
      assert.equal(attempt.status, 401);
    }

    const blocked = await request(app)
      .post('/api/auth/login')
      .send({ email: ada.email, password: ada.password });
    assert.equal(blocked.status, 429);
    assert.equal(blocked.body.error, 'Too many attempts, please try again later');
  });

  it('rate-limits register attempts with 429 after 10 attempts (#17)', async () => {
    await clearUsers(await connectToDatabase());

    for (let i = 0; i < 10; i += 1) {
      const attempt = await request(app)
        .post('/api/auth/register')
        .send({ ...ada, email: `limit-${i}@example.com` });
      assert.equal(attempt.status, 200);
    }

    const blocked = await request(app)
      .post('/api/auth/register')
      .send({ ...ada, email: 'limit-10@example.com' });
    assert.equal(blocked.status, 429);
    assert.equal(blocked.body.error, 'Too many attempts, please try again later');
  });
});
