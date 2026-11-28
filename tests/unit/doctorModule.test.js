// tests/unit/doctorModule.test.js — TDD for Doctor & Slot Management
const DoctorRepository = require('../../src/repositories/doctorRepo');
const DoctorService = require('../../src/services/doctorService');
const Database = require('../../src/config/db');
const fs = require('fs');
const path = require('path');

describe('Doctor Module (Repo & Service)', () => {
  let db;
  let repo;
  let service;

  beforeAll(() => {
    db = Database.getInstance();
    const schemaSql = fs.readFileSync(path.join(__dirname, '../../db/schema.sql'), 'utf-8');
    db.exec(schemaSql);
    repo = new DoctorRepository(db);
    service = new DoctorService(repo);
  });

  afterAll(() => {
    Database.resetInstance();
  });

  beforeEach(() => {
    db.prepare('DELETE FROM doctor_slots').run();
    db.prepare('DELETE FROM doctors').run();
  });

  it('should create doctor and validate consultation fee', () => {
    expect(() => {
      service.createDoctor({ name: 'Dr. Invalid', specialization: 'Dentistry', consultation_fee: -10 });
    }).toThrow('Consultation fee must be non-negative');

    const doc = service.createDoctor({
      name: 'Dr. Gregory House',
      specialization: 'Diagnostic Medicine',
      consultation_fee: 75,
      phone: '01711998877',
      email: 'house@clinic.com',
    });

    expect(doc.id).toBeDefined();
    expect(doc.name).toBe('Dr. Gregory House');
  });

  it('should add slots and retrieve available slots for a given day', () => {
    const doc = service.createDoctor({
      name: 'Dr. Sarah Connor',
      specialization: 'Cardiology',
      consultation_fee: 50,
    });

    service.addDoctorSlot(doc.id, 'Monday', '09:00', '09:30');
    service.addDoctorSlot(doc.id, 'Monday', '09:30', '10:00');

    const mondaySlots = service.getDoctorSlots(doc.id, 'Monday');
    expect(mondaySlots.length).toBe(2);
    expect(mondaySlots[0].start_time).toBe('09:00');
  });

  it('should find doctor by ID or list all doctors', () => {
    const doc = service.createDoctor({ name: 'Dr. Watson', specialization: 'GP', consultation_fee: 30 });
    const fetched = service.getDoctorById(doc.id);
    expect(fetched.name).toBe('Dr. Watson');

    const all = service.getAllDoctors();
    expect(all.length).toBe(1);
  });
});
