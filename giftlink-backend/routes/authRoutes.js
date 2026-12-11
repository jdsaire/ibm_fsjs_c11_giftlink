// authRoutes.js: mounted at /api/auth in app.js. Accounts: register and log in.
import bcrypt from 'bcryptjs';
import express from 'express';
import { rateLimit, MemoryStore } from 'express-rate-limit';
import { body, validationResult } from 'express-validator';
import jwt from 'jsonwebtoken';
import { ObjectId } from 'mongodb';

import requireAuth from '../middleware/requireAuth.js';
import connectToDatabase from '../models/db.js';

const router = express.Router();

export const TOKEN_LIFETIME = '1h';
export const MIN_PASSWORD_LENGTH = 8;

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX_ATTEMPTS = 10;

const registerStore = new MemoryStore();
const loginStore = new MemoryStore();

const registerLimiter = rateLimit({
  windowMs: RATE_LIMIT_WINDOW_MS,
  limit: RATE_LIMIT_MAX_ATTEMPTS,
  store: registerStore,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many attempts, please try again later' },
});

const loginLimiter = rateLimit({
  windowMs: RATE_LIMIT_WINDOW_MS,
  limit: RATE_LIMIT_MAX_ATTEMPTS,
  store: loginStore,
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many attempts, please try again later' },
});

export function resetAuthRateLimiters() {
  registerStore.resetAll();
  loginStore.resetAll();
}

// Read when a token is signed, not at import, so the value from .env is in place.
function signToken(userId) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not set. Add it to giftlink-backend/.env');
  }
  // The token carries only the user's id, as the course's labs have it, and
  // stops working after an hour (D-04), so a leaked token has a short life.
  return jwt.sign({ user: { id: userId.toString() } }, secret, { expiresIn: TOKEN_LIFETIME });
}

// Answers 400 with every failed rule, before the handler runs.
function rejectInvalid(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
}

const email = body('email').trim().isEmail().withMessage('A valid email is required');
const registerPassword = body('password')
  .isString()
  .isLength({ min: MIN_PASSWORD_LENGTH })
  .withMessage(`Password must be at least ${MIN_PASSWORD_LENGTH} characters`);
const loginPassword = body('password').isString().notEmpty().withMessage('A password is required');

// POST /api/auth/register {firstName, lastName, email, password}
router.post(
  '/register',
  registerLimiter,
  body('firstName').trim().notEmpty().withMessage('First name is required'),
  body('lastName').trim().notEmpty().withMessage('Last name is required'),
  email,
  registerPassword,
  rejectInvalid,
  async (req, res) => {
    const db = await connectToDatabase();
    const users = db.collection('users');

    if (await users.findOne({ email: req.body.email })) {
      req.log.error('Email id already exists');
      return res.status(400).json({ error: 'Email id already exists' });
    }

    // Only a salted bcrypt hash is stored, never the password itself.
    const hash = await bcrypt.hash(req.body.password, await bcrypt.genSalt(10));

    let result;
    try {
      result = await users.insertOne({
        email: req.body.email,
        firstName: req.body.firstName,
        lastName: req.body.lastName,
        password: hash,
        createdAt: new Date(),
      });
    } catch (err) {
      if (err?.code === 11000) {
        req.log.error('Email id already exists');
        return res.status(400).json({ error: 'Email id already exists' });
      }
      throw err;
    }

    const authtoken = signToken(result.insertedId);
    req.log.info('User registered successfully');
    res.json({ authtoken, email: req.body.email });
  }
);

// One answer for an unknown email and a wrong password, so the API never reveals
// which emails have accounts. 401 means "not authenticated".
const LOGIN_FAILED = { error: 'Invalid email or password' };

// A hash of nothing in particular: an unknown email is still checked against a
// hash, so it takes as long as a wrong password and the timing gives nothing away.
const NO_USER_HASH = bcrypt.hashSync('no-such-user', 10);

// POST /api/auth/login {email, password}
router.post('/login', loginLimiter, email, loginPassword, rejectInvalid, async (req, res) => {
  const db = await connectToDatabase();
  const user = await db.collection('users').findOne({ email: req.body.email });
  const matches = await bcrypt.compare(req.body.password, user?.password ?? NO_USER_HASH);

  if (!user || !matches) {
    req.log.warn(user ? 'Wrong password' : 'Unknown email');
    return res.status(401).json(LOGIN_FAILED);
  }

  const authtoken = signToken(user._id);
  req.log.info('User logged in successfully');
  res.json({ authtoken, userName: user.firstName, userEmail: user.email });
});

// PUT /api/auth/update {name}, with the login token in the Authorization header.
// The user is the one the token names (D-05), never one named in the request.
router.put(
  '/update',
  requireAuth,
  body('name').trim().notEmpty().withMessage('A name is required'),
  rejectInvalid,
  async (req, res) => {
    const db = await connectToDatabase();
    const updated = await db.collection('users').findOneAndUpdate(
      { _id: ObjectId.createFromHexString(req.userId) },
      { $set: { firstName: req.body.name, updatedAt: new Date() } },
      { returnDocument: 'after' }
    );

    if (!updated) {
      req.log.error('User not found');
      return res.status(404).json({ error: 'User not found' });
    }

    const authtoken = signToken(updated._id);
    req.log.info('User updated successfully');
    res.json({ authtoken });
  }
);

export default router;
