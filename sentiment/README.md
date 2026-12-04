# sentiment

A small Express service, separate from the API, that scores a sentence. It listens on port **3000** (or `PORT`).

- `POST /sentiment` with `{"sentence": "…"}` (the course's `?sentence=…` also works) answers `{"sentimentScore": n, "sentiment": "positive" | "neutral" | "negative"}`. Below 0 is negative, 0 to 0.33 neutral, above 0.33 positive. No sentence: 400.
- The score is the average AFINN word score over the sentence (the `natural` library). No machine-learning model is involved.
- **Run:** `npm start`. **Test:** `npm test` (no database needed).
- How it works and where it falls short: [docs/learn/G4-sentiment.md](../docs/learn/G4-sentiment.md).
