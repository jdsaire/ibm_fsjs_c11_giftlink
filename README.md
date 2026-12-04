# GiftLink

GiftLink connects people who want to give away household items they no longer need with people who prefer free second-hand items to buying new. This repository is coursework for the IBM *JavaScript Full Stack Capstone Project*. It is built on the [IBM Skills Network capstone template](https://github.com/ibm-developer-skills-network/tqqej-fullstack-capstone-template) (Apache-2.0, see [LICENSE](LICENSE)) and rebuilt on a current JavaScript stack.

> Status: back end complete (stage S1). The front end follows in a later stage.

## What is in here

| Folder | What it is | Port |
|---|---|---|
| [`giftlink-backend/`](giftlink-backend/) | Express API: gifts, search and accounts, backed by MongoDB | 3060 |
| [`sentiment/`](sentiment/) | Small Express service that scores a sentence as positive, neutral or negative | 3000 |
| [`giftlink-frontend/`](giftlink-frontend/) | React front end (template skeleton, rebuilt in a later stage) | 9000 |
| [`docs/`](docs/) | Learning docs, run evidence and security notes | — |
| [`scripts/`](scripts/) | The Node version guard every package runs before install, start and test | — |

## Stack

| Layer | Choice |
|---|---|
| Runtime | Node.js 26 LTS, ES modules |
| API | Express 5, pino logging, express-validator |
| Data | MongoDB 8.2 (local container), official `mongodb` driver 7.9 |
| Accounts | bcryptjs password hashing, JSON Web Tokens |
| Sentiment | `natural` (AFINN word list) |
| Quality | ESLint flat config; API tests with `node:test` and supertest |

## Run it locally

1. **Select Node 26.** The repo pins it in [`.node-version`](.node-version). With [fnm](https://github.com/Schniz/fnm): `fnm use` in the repo root (or let `fnm env --use-on-cd` do it). Any install, start or test on another Node version stops with a message saying so.
2. **Create the local environment files** from the samples: `.env.sample` → `.env` in the root, `giftlink-backend/`, and `giftlink-backend/util/import-mongo/`. These files are git-ignored.
3. **Start MongoDB** (Docker): `docker-compose up -d mongo`. For the tests, also `docker-compose --profile test up -d mongo-test`.
4. **Install:** `npm ci` in the root, `giftlink-backend/`, `giftlink-backend/util/import-mongo/` and `sentiment/`.
5. **Start the API:** `npm start` in `giftlink-backend/` → http://localhost:3060/api/gifts. A fresh database gets the 16 sample gifts on first start.
6. **Start the sentiment service:** `npm start` in `sentiment/` → `POST http://localhost:3000/sentiment`.
7. **Check:** `npm test` and `npm run lint` in the root.

## Documentation

- [docs/learn/](docs/learn/README.md): how each part works, file by file, with a glossary.
- [docs/evidence/](docs/evidence/README.md): outputs from real runs, and the [manifest](docs/evidence/MANIFEST.md) of course tasks.
- [docs/security.md](docs/security.md): security changes against the course's instructions, each tracked in an issue.

## Known limits

Carried knowingly and listed here so nothing is hidden. Updated as the build progresses.

- No TypeScript; the project is plain modern JavaScript.
- No front-end tests; API tests cover the back end.
- The front end stores its login token in `sessionStorage`, which page scripts can read (an HttpOnly cookie is the stronger alternative).
- The product photos in `giftlink-frontend/public/images/` are full size and their licence is not stated beyond "to be used for this project".
- No rate limiting on login and register yet ([#17](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/issues/17)); the other open security items are listed in [docs/security.md](docs/security.md).
- Sentiment is a word-list average: short sentences swing harder, and "This is fine" scores negative ([why](docs/learn/G4-sentiment.md#k23-lexicon-sentiment)).
