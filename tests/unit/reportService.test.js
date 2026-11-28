// tests/unit/reportService.test.js — TDD for ReportService SQL Aggregations
const ReportService = require('../../src/services/reportService');
const Database = require('../../src/config/db');
const fs = require('fs');
const path = require('path');

describe('ReportService (Aggregated Reports)', () => {
  let db;
  let service;

  beforeAll(() => {
    db = Database.getInstance();
    const schemaSql = fs.readFileSync(path.join(__dirname, '../../db/schema.sql'), 'utf-8');
    db.exec(schemaSql);
    service = new ReportService(db);
  });

  afterAll(() => {
    Database.resetInstance();
  });

  beforeEach(() => {
    db.prepare('DELETE FROM invoices').run();
    db.prepare('DELETE FROM appointments').run();
    db.prepare('DELETE FROM doctors').run();
    db.prepare('DELETE FROM patients').run();

    db.prepare("INSERT INTO patients (id, name, phone, dob) VALUES (1, 'Alice', '01711', '1990-01-01')").run();
    db.prepare("INSERT INTO doctors (id, name, specialization, consultation_fee) VALUES (1, 'Dr. Smith', 'General', 50)").run();
    db.prepare("INSERT INTO appointments (id, patient_id, doctor_id, date, time_slot, status) VALUES (1, 1, 1, '2026-12-01', '09:00', 'COMPLETED')").run();
    db.prepare("INSERT INTO invoices (id, appointment_id, subtotal, discount_type, discount_amount, total, status) VALUES (1, 1, 50, 'NONE', 0, 50, 'PAID')").run();
  });

  it('should compute total and paid revenue correctly using SQL aggregation', () => {
    const summary = service.getRevenueSummary();
    expect(summary.totalInvoices).toBe(1);
    expect(summary.paidRevenue).toBe(50);
    expect(summary.pendingRevenue).toBe(0);
  });

  it('should group appointments per doctor correctly', () => {
    const docReport = service.getDoctorAppointmentsReport();
    expect(docReport.length).toBe(1);
    expect(docReport[0].name).toBe('Dr. Smith');
    expect(docReport[0].appointment_count).toBe(1);
  });
});
