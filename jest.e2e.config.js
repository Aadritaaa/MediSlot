// jest.e2e.config.js — Separate Jest config for Selenium E2E tests
module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/tests/e2e/**/*.test.js'],
  testTimeout: 30000, // Selenium tests need more time
};
