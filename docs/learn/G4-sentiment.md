# G4: sentiment

**Concepts:** K23 · K24. Glossary: [README.md](README.md).

**What this gate built.** The sentiment service: a second, separate Express app that takes a sentence and answers with a score and a label (positive, neutral or negative), rebuilt on Express 5 with ES modules, plus its tests.

## Read-along tour

### K23 Lexicon sentiment

1. **Open** [`/sentiment/index.js`](../../sentiment/index.js). **Look at** `new natural.SentimentAnalyzer('English', natural.PorterStemmer, 'afinn')`.
2. **What it does:** AFINN is a fixed list of 3,382 English words and phrases, each with a score from -5 to +5 ("wonderful" +4, "terrible" -3). The sentence is split into words, each word is cut back to its stem ("works" → "work") and looked up, and the scores are **averaged over every word in the sentence**. Words not in the list count as 0. No machine-learning model is trained or called.
3. **Look at** `labelFor(score)`: the course's rule. Below 0 is negative, 0 to 0.33 is neutral, above 0.33 is positive.
4. **Why averaging matters:** "This lamp is wonderful and works great" has 7 words; "wonderful" +4 and "great" +3 give 7 ÷ 7 = **1.0**. "Great lamp!" has 2 words, so +3 ÷ 2 = **1.5**. Short sentences swing harder. And "This is fine" scores **-0.667**: the list has "fine" +2 and "fines" -2, both stem to "fine", and when the library stems the list the later entry, -2, overwrites the earlier one. So -2 ÷ 3 words. A word list has no sense of context, and stemming can merge words with opposite meanings; those are the method's limits.
5. **C#/.NET twin:** a rules-based scorer over a `Dictionary<string, int>`, no ML.NET model.

### K24 Microservice boundary

1. **Compare** [`/sentiment/package.json`](../../sentiment/package.json) with [`/giftlink-backend/package.json`](../../giftlink-backend/package.json): two packages, two sets of dependencies, two `npm start`s. The sentiment service has no database and no `mongodb` dependency.
2. **Look at** the end of `index.js`: it listens on `process.env.PORT || 3000`, while the gift API listens on 3060. Each runs, fails and restarts on its own.
3. **Look at** `export const app` and `if (import.meta.main)`: the tests import `app` without starting a server (the same pattern as the gift API).
4. **Input:** the service reads `{"sentence": "…"}` from a JSON body, and still accepts the course's form, `?sentence=…` in the URL. Nothing to score → **400** `{"error":"No sentence provided"}`.
5. **C#/.NET twin:** a second minimal-API project in the same solution, on its own port.

## Try it

```bash
cd ~/dev/ibm_fsjs_c11_giftlink/sentiment && npm start
```

Then, in another Terminal tab:

```bash
curl -X POST http://localhost:3000/sentiment -H 'Content-Type: application/json' -d '{"sentence":"The table is broken and the drawer is terrible"}'
```

Expected: `{"sentimentScore":-0.4444444444444444,"sentiment":"negative"}`. All five samples are in [`sentiment.txt`](../evidence/sentiment.txt).

## Questions this doc answers

- Where does the score come from, if no machine-learning model is involved?
- Why does a short sentence score higher than a long one with the same good words?
- Why does "This is fine" come out negative?
- Where exactly are the lines between negative, neutral and positive?
- Why is sentiment a separate service with its own port, and what does it share with the gift API?
