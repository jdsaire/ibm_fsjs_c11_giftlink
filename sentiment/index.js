// index.js: the GiftLink sentiment service.
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';
import natural from 'natural';
import pinoHttp from 'pino-http';

import logger from './logger.js';

dotenv.config({ path: fileURLToPath(new URL('.env', import.meta.url)), quiet: true });

const port = process.env.PORT || 3000;

// A lexicon scorer: each word is looked up (after stemming) in the AFINN list,
// where words carry a score from -5 to +5, and the scores are averaged.
// No trained model is involved. Built once, reused for every request.
const analyzer = new natural.SentimentAnalyzer('English', natural.PorterStemmer, 'afinn');
const tokenizer = new natural.WordTokenizer();

// The course's rule: below 0 is negative, 0 to 0.33 is neutral, above 0.33 is positive.
export function labelFor(score) {
  if (score < 0) return 'negative';
  if (score <= 0.33) return 'neutral';
  return 'positive';
}

export const app = express();

app.use(express.json());
app.use(pinoHttp({ logger }));

// POST /sentiment with {"sentence": "..."} in the body.
// ?sentence=... in the URL also works, as the course's version read it from there.
app.post('/sentiment', (req, res) => {
  const sentence = req.body?.sentence ?? req.query.sentence;

  if (typeof sentence !== 'string' || sentence.trim() === '') {
    logger.error('No sentence provided');
    return res.status(400).json({ error: 'No sentence provided' });
  }

  try {
    const sentimentScore = analyzer.getSentiment(tokenizer.tokenize(sentence));
    const sentiment = labelFor(sentimentScore);

    logger.info(`Sentiment analysis result: ${sentimentScore}`);
    res.status(200).json({ sentimentScore, sentiment });
  } catch (error) {
    logger.error(`Error performing sentiment analysis: ${error}`);
    res.status(500).json({ message: 'Error performing sentiment analysis' });
  }
});

// Start only when this file is run (npm start), not when the tests import it.
if (import.meta.main) {
  app.listen(port, () => {
    logger.info(`Server running on port ${port}`);
  });
}
