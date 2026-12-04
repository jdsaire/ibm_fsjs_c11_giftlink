// searchRoutes.js: mounted at /api/search in app.js.
import express from 'express';
import connectToDatabase from '../models/db.js';

const router = express.Router();

// Characters with a special meaning inside a regular expression are escaped,
// so a search for "a(b" looks for those letters instead of failing.
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/search?name=&category=&condition=&age_years=
// Every filter is optional; only the ones given narrow the result.
router.get('/', async (req, res) => {
  const { name, category, condition, age_years: ageYears } = req.query;
  const query = {};

  // Name: partial, case-insensitive match, and only when it isn't blank.
  if (typeof name === 'string' && name.trim() !== '') {
    query.name = { $regex: escapeRegex(name.trim()), $options: 'i' };
  }
  if (typeof category === 'string' && category !== '') {
    query.category = category;
  }
  if (typeof condition === 'string' && condition !== '') {
    query.condition = condition;
  }
  // Age: at most this many years old.
  if (typeof ageYears === 'string' && ageYears !== '') {
    const maxAge = Number.parseInt(ageYears, 10);
    if (Number.isNaN(maxAge)) {
      return res.status(400).json({ error: 'age_years must be a number' });
    }
    query.age_years = { $lte: maxAge };
  }

  const db = await connectToDatabase();
  const gifts = await db.collection('gifts').find(query).toArray();
  res.json(gifts);
});

export default router;
