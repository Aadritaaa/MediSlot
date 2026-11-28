// tests/integration/health.test.js — Verify the /health endpoint works
const request = require('supertest');
const app = require('../../src/app');

describe('GET /health', () => {
  it('should return status ok with a timestamp', async () => {
    const res = await request(app).get('/health');

    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.timestamp).toBeDefined();
  });
});
