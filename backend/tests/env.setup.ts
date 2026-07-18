process.env.NODE_ENV = 'test';
process.env.JWT_ACCESS_SECRET = 'test-only-secret-do-not-use-in-prod-0123456789';
// Overridden with the real in-memory server URI by mongo.setup.ts before any test runs;
// this placeholder only needs to satisfy env validation at module-load time.
process.env.MONGODB_URI = 'mongodb://localhost:27017/placeholder';
process.env.CORS_ORIGIN = '*';
