// tests/e2e/clinicFlow.e2e.test.js — API-level end-to-end workflow tests (Supertest, no browser)
const request = require('supertest');
const app = require('../../src/app');
const Database = require('../../src/config/db');
const seedDatabase = require('../../db/seed');

describe('E2E Clinical Operations Workflow', () => {
  let server;
  let db;

  beforeAll((done) => {
    process.env.NODE_ENV = 'test';
    db = Database.getInstance();
    seedDatabase();
    server = app.listen(0, done); // Dynamic port
  });

  afterAll((done) => {
    Database.resetInstance();
    server.close(done);
  });

  it('Flow 1: Staff should fail login with bad credentials and succeed with correct credentials', async () => {
    const badLogin = await request(app)
      .post('/login')
      .send({ username: 'admin', password: 'wrongpassword' });
    expect(badLogin.status).toBe(302);
    expect(badLogin.header.location).toBe('/login');

    const goodLogin = await request(app)
      .post('/login')
      .send({ username: 'admin', password: 'admin123' });
    expect(goodLogin.status).toBe(302);
    expect(goodLogin.header.location).toBe('/patients');
  });

  it('Flow 2: Should register a patient, book an appointment, and prevent double-booking', async () => {
    // 1. Create Patient
    const patientRes = await request(app)
      .post('/patients')
      .send({
        name: 'Selenium Patient',
        phone: '01888999000',
        dob: '1995-05-15',
        gender: 'female',
      });
    expect(patientRes.status).toBe(302);

    // 2. Book appointment for Dr. Sarah Connor (id 1)
    const bookRes = await request(app)
      .post('/appointments')
      .send({
        patientId: 1,
        doctorId: 1,
        date: '2028-10-10',
        timeSlot: '09:00',
        reason: 'E2E Testing',
      });
    expect(bookRes.status).toBe(302);
    expect(bookRes.header.location).toBe('/appointments');

    // 3. Attempt duplicate booking for same doctor & slot -> should fail and redirect to /appointments/new
    const dupRes = await request(app)
      .post('/appointments')
      .send({
        patientId: 2,
        doctorId: 1,
        date: '2028-10-10',
        timeSlot: '09:00',
      });
    expect(dupRes.status).toBe(302);
    expect(dupRes.header.location).toBe('/appointments/new');
  });
});
