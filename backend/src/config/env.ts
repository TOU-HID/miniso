import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

// An unset .env value (e.g. "FIREBASE_PROJECT_ID=") comes through as "", not undefined —
// treat blank strings as absent so optional fields don't fail min(1) validation.
const optionalString = () =>
  z.preprocess((v) => (v === '' ? undefined : v), z.string().min(1).optional());

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  MONGODB_URI: z.string().min(1, 'MONGODB_URI is required'),
  JWT_ACCESS_SECRET: z.string().min(16, 'JWT_ACCESS_SECRET must be at least 16 characters'),
  CORS_ORIGIN: z.string().default('*'),
  FIREBASE_PROJECT_ID: optionalString(),
  FIREBASE_CLIENT_EMAIL: optionalString(),
  FIREBASE_PRIVATE_KEY: optionalString(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment configuration:');
  console.error(parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;

export const firebaseConfigured = Boolean(
  env.FIREBASE_PROJECT_ID && env.FIREBASE_CLIENT_EMAIL && env.FIREBASE_PRIVATE_KEY
);
