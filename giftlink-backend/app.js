// app.js: the GiftLink API.
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import pinoHttp from 'pino-http';

import logger from './logger.js';
import connectToDatabase from './models/db.js';
import authRoutes from './routes/authRoutes.js';
import giftRoutes from './routes/giftRoutes.js';
import searchRoutes from './routes/searchRoutes.js';
import { loadData } from './util/import-mongo/index.js';

// Read giftlink-backend/.env. Values already in the environment win.
dotenv.config({ path: fileURLToPath(new URL('.env', import.meta.url)), quiet: true });

const port = 3060;

export const app = express();

// The middleware pipeline: each request passes through these in order.
app.use(cors()); // allow the front end, served from another port, to call the API
app.use(express.json()); // parse JSON request bodies into req.body
app.use(pinoHttp({ logger })); // log every request and its response

// Routes
app.use('/api/gifts', giftRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/auth', authRoutes);

app.get('/', (req, res) => {
  res.send('Inside the server');
});

// Error handler: Express 5 sends here any error thrown in a route, including
// a rejected await inside an async handler.
app.use((err, req, res, _next) => {
  req.log.error(err);
  res.status(500).send('Internal Server Error');
});

// Start only when this file is run (npm start), not when the tests import it.
if (import.meta.main) {
  await connectToDatabase();
  logger.info('Connected to DB');

  // A fresh database gets the 16 sample gifts; a seeded one is left alone.
  await loadData();

  app.listen(port, () => {
    logger.info(`Server running on port ${port}`);
  });
}
