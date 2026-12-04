// giftRoutes.js: mounted at /api/gifts in app.js.
import express from 'express';
import connectToDatabase from '../models/db.js';

const router = express.Router();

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

// POST /api/gifts: add a gift (kept from the course template).
router.post('/', async (req, res) => {
  const db = await connectToDatabase();
  const result = await db.collection('gifts').insertOne(req.body);
  res.status(201).json({ ...req.body, _id: result.insertedId });
});

// Express 5 passes any error thrown in these async handlers to the error
// handler in app.js, so no try/catch is needed here.
export default router;
