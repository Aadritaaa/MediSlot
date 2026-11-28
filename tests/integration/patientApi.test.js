// tests/integration/patientApi.test.js — Integration test for /api/patients
const request = require('supertest');
const app = require('../../src/app');
const Database = require('../../src/config/db');
const fs = require('fs');
const path = require('path');

describe('Patient REST API (/api/patients)', () => {
  let db;

  beforeAll(() => {
    db = Database.getInstance();
    const schemaSql = fs.readFileSync(path.join(__dirname, '../../db/schema.sql'), 'utf-8');
    db.exec(schemaSql);
  });

  afterAll(() => {
    Database.resetInstance();
  });

  beforeEach(() => {
    db.prepare('DELETE FROM patients').run();
  });

  it('POST /api/patients — should register a new patient', async () => {
    const res = await request(app)
      .post('/api/patients')
      .send({
        name: 'Sarah Connor',
        phone: '01711223344',
        email: 'sarah@resistance.org',
        dob: '1985-02-28',
        gender: 'female',
        address: 'Los Angeles',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.id).toBeDefined();
    expect(res.body.data.name).toBe('Sarah Connor');
  });

  it('POST /api/patients — should return 400 when name is missing', async () => {
    const res = await request(app)
      .post('/api/patients')
      .send({
        phone: '01711223344',
        dob: '1985-02-28',
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toContain('Patient name is required');
  });

  it('GET /api/patients — should list and search patients', async () => {
    // Insert 2 records
    await request(app).post('/api/patients').send({ name: 'Alpha', phone: '01700000001', dob: '1990-01-01' });
    await request(app).post('/api/patients').send({ name: 'Beta', phone: '01700000002', dob: '1992-02-02' });

    const res = await request(app).get('/api/patients?q=Alpha');
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(1);
    expect(res.body.data[0].name).toBe('Alpha');
  });

  it('GET /api/patients/:id — should return 404 for non-existent patient', async () => {
    const res = await request(app).get('/api/patients/9999');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });
});
