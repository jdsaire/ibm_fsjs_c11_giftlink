// giftRoutes.js: mounted at /api/gifts in app.js.
import express from 'express';
import { body, validationResult } from 'express-validator';
import { ObjectId } from 'mongodb';

import requireAuth from '../middleware/requireAuth.js';
import connectToDatabase from '../models/db.js';

const router = express.Router();

export const GIFT_CATEGORIES = ['Living Room', 'Bedroom', 'Bathroom', 'Kitchen', 'Office'];
export const GIFT_CONDITIONS = ['New', 'Like New', 'Older'];

function rejectInvalid(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
}

// GET /api/gifts: every gift.
router.get('/', async (req, res) => {
  const db = await connectToDatabase();
  const gifts = await db.collection('gifts').find({}).toArray();
  res.json(gifts);
});

// GET /api/gifts/:id: one gift, found by the data's own string id (not Mongo's _id).
router.get('/:id', async (req, res) => {
  const db = await connectToDatabase();
  const gift = await db.collection('gifts').findOne({ id: req.params.id });

  if (!gift) {
    return res.status(404).send('Gift not found');
  }
  res.json(gift);
});

// POST /api/gifts: add a gift (authenticated and schema-checked, #20).
router.post(
  '/',
  requireAuth,
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('category')
    .isIn(GIFT_CATEGORIES)
    .withMessage(`Category must be one of: ${GIFT_CATEGORIES.join(', ')}`),
  body('condition')
    .isIn(GIFT_CONDITIONS)
    .withMessage(`Condition must be one of: ${GIFT_CONDITIONS.join(', ')}`),
  body('age_years')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('age_years must be a non-negative number'),
  body('id').optional().trim().notEmpty().withMessage('id must not be empty'),
  body('description').optional().isString().trim(),
  body('zipcode').optional().isString().trim(),
  body('image').optional().isString().trim(),
  rejectInvalid,
  async (req, res) => {
    const db = await connectToDatabase();
    const doc = {
      id: req.body.id ? String(req.body.id).trim() : String(Date.now()),
      name: req.body.name.trim(),
      category: req.body.category,
      condition: req.body.condition,
      posted_by: req.userId,
      date_added:
        typeof req.body.date_added === 'number' && Number.isFinite(req.body.date_added)
          ? req.body.date_added
          : Math.floor(Date.now() / 1000),
    };
    if (req.body.age_years !== undefined) {
      doc.age_years = Number(req.body.age_years);
    }
    if (req.body.description !== undefined) {
      doc.description = req.body.description;
    }
    if (req.body.zipcode !== undefined) {
      doc.zipcode = req.body.zipcode;
    }
    if (req.body.image !== undefined) {
      doc.image = req.body.image;
    }

    const result = await db.collection('gifts').insertOne(doc);
    res.status(201).json({ ...doc, _id: result.insertedId });
  }
);

// POST /api/gifts/:id/comments: add an authenticated comment on a gift (#9).
router.post(
  '/:id/comments',
  requireAuth,
  body('comment')
    .isString()
    .trim()
    .isLength({ min: 1, max: 500 })
    .withMessage('Comment text must be between 1 and 500 characters'),
  rejectInvalid,
  async (req, res) => {
    const db = await connectToDatabase();
    const gifts = db.collection('gifts');
    const gift = await gifts.findOne({ id: req.params.id });
    if (!gift) {
      return res.status(404).send('Gift not found');
    }

    const user = await db
      .collection('users')
      .findOne({ _id: ObjectId.createFromHexString(req.userId) });
    if (!user) {
      return res.status(401).json({ error: 'User account not found' });
    }

    const author = [user.firstName, user.lastName].filter(Boolean).join(' ') || 'Member';
    const entry = {
      id: new ObjectId().toString(),
      author,
      comment: req.body.comment.trim(),
      createdAt: new Date().toISOString(),
    };

    await gifts.updateOne({ id: req.params.id }, { $push: { comments: entry } });
    res.status(201).json(entry);
  }
);

// Express 5 passes any error thrown in these async handlers to the error
// handler in app.js, so no try/catch is needed here.
export default router;
