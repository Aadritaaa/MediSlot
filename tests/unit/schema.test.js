// tests/unit/schema.test.js — Verify schema initialization and constraints
const Database = require('../../src/config/db');
const fs = require('fs');
const path = require('path');

describe('Database Schema & Integrity Constraints', () => {
  let db;

  beforeAll(() => {
    db = Database.getInstance();
    const schemaSql = fs.readFileSync(path.join(__dirname, '../../db/schema.sql'), 'utf-8');
    db.exec(schemaSql);
  });

  afterAll(() => {
    Database.resetInstance();
  });

  it('should create all required tables', () => {
    const tables = db
      .prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name")
      .all()
      .map((t) => t.name);

    expect(tables).toContain('users');
    expect(tables).toContain('patients');
    expect(tables).toContain('doctors');
    expect(tables).toContain('doctor_slots');
    expect(tables).toContain('appointments');
    expect(tables).toContain('invoices');
    expect(tables).toContain('payments');
    expect(tables).toContain('notifications');
  });

  it('should enforce unique booking constraint per doctor, date, and slot', () => {
    // Insert patient & doctor
    const p = db.prepare('INSERT INTO patients (name, phone, dob) VALUES (?, ?, ?)').run('Test Patient', '01700000000', '1990-01-01');
    const d = db.prepare('INSERT INTO doctors (name, specialization, consultation_fee) VALUES (?, ?, ?)').run('Dr. Test', 'General', 50);

    // Book first appointment
    db.prepare('INSERT INTO appointments (patient_id, doctor_id, date, time_slot, status) VALUES (?, ?, ?, ?, ?)').run(
      p.lastInsertRowid,
      d.lastInsertRowid,
      '2026-12-01',
      '10:00',
      'BOOKED'
    );

    // Try booking identical slot for same doctor -> should throw unique constraint error
    expect(() => {
      db.prepare('INSERT INTO appointments (patient_id, doctor_id, date, time_slot, status) VALUES (?, ?, ?, ?, ?)').run(
        p.lastInsertRowid,
        d.lastInsertRowid,
        '2026-12-01',
        '10:00',
        'BOOKED'
      );
    }).toThrow(/UNIQUE constraint failed/);
  });
});
