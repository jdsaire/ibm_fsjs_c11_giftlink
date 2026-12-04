import pino from 'pino';

// One logger for the whole API. Readable colour output while developing,
// plain JSON lines in production, and nothing at all during tests.
const env = process.env.NODE_ENV;

let logger;
if (env === 'production') {
  logger = pino();
} else if (env === 'test') {
  logger = pino({ level: 'silent' });
} else {
  logger = pino({ level: 'debug', transport: { target: 'pino-pretty' } });
}

export default logger;
