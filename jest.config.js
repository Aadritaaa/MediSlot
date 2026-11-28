// jest.config.js — Jest configuration for unit and integration tests
module.exports = {
  testEnvironment: 'node',
  // Run tests in tests/unit and tests/integration (not e2e)
  testMatch: ['**/tests/unit/**/*.test.js', '**/tests/integration/**/*.test.js'],
  // Coverage settings
  collectCoverageFrom: [
    'src/services/**/*.js',
    'src/patterns/**/*.js',
    'src/repositories/**/*.js',
    'src/config/**/*.js',
  ],
  coverageDirectory: 'coverage',
  coverageThreshold: {
    global: {
      lines: 80,
    },
  },
};
