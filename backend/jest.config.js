/** @type {import('jest').Config} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  setupFiles: ['<rootDir>/tests/env.setup.ts'],
  setupFilesAfterEnv: ['<rootDir>/tests/mongo.setup.ts'],
  testMatch: ['**/tests/**/*.test.ts'],
  clearMocks: true,
};
