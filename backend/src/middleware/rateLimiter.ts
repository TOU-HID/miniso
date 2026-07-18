import rateLimit from 'express-rate-limit';
import { env } from '../config/env';

export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  // Test suites legitimately sign up far more than 20 users in a 15-minute window
  // (`npm test` runs all files in one process via --runInBand, sharing this in-memory
  // store) — this limiter exists to slow down real brute-force clients, not test runs.
  skip: () => env.NODE_ENV === 'test',
  message: { success: false, error: { code: 'RATE_LIMITED', message: 'Too many requests, try again later' } },
});
