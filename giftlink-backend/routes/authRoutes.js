// authRoutes.js: mounted at /api/auth in app.js. Accounts: register and log in.
import bcrypt from 'bcryptjs';
import express from 'express';
import { body, validationResult } from 'express-validator';
import jwt from 'jsonwebtoken';

import connectToDatabase from '../models/db.js';

const router = express.Router();

export const TOKEN_LIFETIME = '1h';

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
const password = body('password').isString().notEmpty().withMessage('A password is required');

// POST /api/auth/register {firstName, lastName, email, password}
router.post(
  '/register',
  body('firstName').trim().notEmpty().withMessage('First name is required'),
  body('lastName').trim().notEmpty().withMessage('Last name is required'),
  email,
  password,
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

    const result = await users.insertOne({
      email: req.body.email,
      firstName: req.body.firstName,
      lastName: req.body.lastName,
      password: hash,
      createdAt: new Date(),
    });

    const authtoken = signToken(result.insertedId);
    req.log.info('User registered successfully');
    res.json({ authtoken, email: req.body.email });
  }
);

// POST /api/auth/login {email, password}
router.post('/login', email, password, rejectInvalid, async (req, res) => {
  const db = await connectToDatabase();
  const user = await db.collection('users').findOne({ email: req.body.email });

  if (!user) {
    req.log.error('User not found');
    return res.status(404).json({ error: 'User not found' });
  }

  if (!(await bcrypt.compare(req.body.password, user.password))) {
    req.log.error('Passwords do not match');
    return res.status(404).json({ error: 'Wrong pasword' });
  }

  const authtoken = signToken(user._id);
  req.log.info('User logged in successfully');
  res.json({ authtoken, userName: user.firstName, userEmail: user.email });
});

export default router;
