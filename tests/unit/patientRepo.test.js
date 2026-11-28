// tests/unit/patientRepo.test.js — TDD for PatientRepository
const PatientRepository = require('../../src/repositories/patientRepo');
const Database = require('../../src/config/db');
const fs = require('fs');
const path = require('path');

describe('PatientRepository', () => {
  let repo;
  let db;

  beforeAll(() => {
    db = Database.getInstance();
    const schemaSql = fs.readFileSync(path.join(__dirname, '../../db/schema.sql'), 'utf-8');
    db.exec(schemaSql);
    repo = new PatientRepository(db);
  });

  afterAll(() => {
    Database.resetInstance();
  });

  beforeEach(() => {
    db.prepare('DELETE FROM patients').run();
  });

  it('should create and retrieve a patient by ID', () => {
    const patientData = {
      name: 'Jane Doe',
      phone: '01712345678',
      email: 'jane@example.com',
      dob: '1992-04-15',
      gender: 'female',
      address: '123 Baker St',
    };

    const created = repo.create(patientData);
    expect(created.id).toBeDefined();
    expect(created.name).toBe('Jane Doe');

    const fetched = repo.findById(created.id);
    expect(fetched).not.toBeNull();
    expect(fetched.phone).toBe('01712345678');
  });

  it('should search patients by name or phone', () => {
    repo.create({ name: 'Alice Smith', phone: '01700112233', dob: '1988-02-10' });
    repo.create({ name: 'Bob Jones', phone: '01899887766', dob: '1975-08-20' });

    const resultsByName = repo.search('alice');
    expect(resultsByName.length).toBe(1);
    expect(resultsByName[0].name).toBe('Alice Smith');

    const resultsByPhone = repo.search('01899');
    expect(resultsByPhone.length).toBe(1);
    expect(resultsByPhone[0].name).toBe('Bob Jones');
  });

  it('should update an existing patient', () => {
    const p = repo.create({ name: 'Mark Wood', phone: '01711223344', dob: '1995-10-12' });
    const updated = repo.update(p.id, { address: 'New Street 45' });
    expect(updated).toBe(true);

    const check = repo.findById(p.id);
    expect(check.address).toBe('New Street 45');
  });

  it('should delete a patient', () => {
    const p = repo.create({ name: 'Temp User', phone: '01799887766', dob: '2000-01-01' });
    const deleted = repo.delete(p.id);
    expect(deleted).toBe(true);

    expect(repo.findById(p.id)).toBeUndefined();
  });
});
