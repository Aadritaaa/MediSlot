// tests/unit/coverageBoost.test.js — Targeted tests covering uncovered branches in services and repositories
const Database = require('../../src/config/db');
const PatientService = require('../../src/services/patientService');
const DoctorService = require('../../src/services/doctorService');
const AppointmentService = require('../../src/services/appointmentService');
const BillingService = require('../../src/services/billingService');
const { DiscountStrategy } = require('../../src/patterns/discountStrategies');
const { SmsNotifier } = require('../../src/patterns/notificationFactory');
const fs = require('fs');
const path = require('path');

describe('Coverage Booster Tests', () => {
  let db;

  beforeAll(() => {
    db = Database.getInstance();
    const schemaSql = fs.readFileSync(path.join(__dirname, '../../db/schema.sql'), 'utf-8');
    db.exec(schemaSql);
  });

  afterAll(() => {
    Database.resetInstance();
  });

  it('PatientService branches: search, update, delete', () => {
    const mockRepo = {
      findAll: jest.fn().mockReturnValue([]),
      search: jest.fn().mockReturnValue([]),
      findById: jest.fn().mockReturnValue({ id: 1, name: 'Alice' }),
      update: jest.fn().mockReturnValue(true),
      delete: jest.fn().mockReturnValue(true),
    };
    const s = new PatientService(mockRepo);

    expect(s.searchPatients('')).toEqual([]);
    expect(s.getAllPatients()).toEqual([]);

    expect(() => s.updatePatient(1, { phone: 'invalid!' })).toThrow('Invalid phone number format');
    expect(s.updatePatient(1, { address: 'New Street' })).toBe(true);
    expect(s.deletePatient(1)).toBe(true);
  });

  it('DoctorService branches: validations and list slots', () => {
    const mockRepo = {
      findById: jest.fn().mockReturnValue({ id: 1, name: 'Dr. House' }),
      findAll: jest.fn().mockReturnValue([]),
      getAllSlotsByDoctor: jest.fn().mockReturnValue([]),
    };
    const s = new DoctorService(mockRepo);

    expect(() => s.createDoctor({ name: '', specialization: 'Cardiology' })).toThrow('Doctor name is required');
    expect(() => s.createDoctor({ name: 'Dr. John', specialization: '' })).toThrow('Specialization is required');
    expect(() => s.addDoctorSlot(1, 'Holiday', '09:00', '10:00')).toThrow('Invalid day of week');
    expect(s.getAllDoctorSlots(1)).toEqual([]);
  });

  it('AppointmentService branches: find, complete, and validations', () => {
    const mockRepo = {
      findById: jest.fn().mockImplementation((id) => {
        if (id === 999) return null;
        if (id === 5) return { id: 5, status: 'COMPLETED' };
        return { id, status: 'BOOKED' };
      }),
      findAll: jest.fn().mockReturnValue([]),
      updateStatus: jest.fn().mockReturnValue({ id: 1, status: 'COMPLETED' }),
    };
    const s = new AppointmentService(mockRepo, null);

    expect(() => s.bookAppointment({})).toThrow('Patient, doctor, date, and time slot are required');
    expect(() => s.cancelAppointment(999)).toThrow('Appointment not found');
    expect(() => s.cancelAppointment(5)).toThrow('Cannot cancel a completed appointment');
    expect(s.completeAppointment(1)).toBeDefined();
    expect(() => s.completeAppointment(999)).toThrow('Appointment not found');
    expect(() => s.getAppointmentById(999)).toThrow('Appointment not found');
    expect(s.getAppointments()).toEqual([]);
  });

  it('BillingService branches: invoice lookup and already paid checks', async () => {
    const s = new BillingService(db);
    expect(() => s.generateInvoice(99999)).toThrow('Appointment not found');
    await expect(s.settleInvoice(99999)).rejects.toThrow('Invoice not found');
    expect(() => s.getInvoiceById(99999)).toThrow('Invoice not found');
  });

  it('Patterns base classes and sms notifier', () => {
    const ds = new DiscountStrategy();
    expect(() => ds.calculateDiscount(100)).toThrow('calculateDiscount must be implemented');

    const sms = new SmsNotifier();
    const res = sms.send('01711223344', 'test sms');
    expect(res.success).toBe(true);
  });
});
