// tests/unit/appointmentModule.test.js — TDD for Appointment Scheduling & Observer Pattern
const AppointmentRepository = require('../../src/repositories/appointmentRepo');
const AppointmentService = require('../../src/services/appointmentService');
const appointmentEvents = require('../../src/patterns/appointmentEvents');
const Database = require('../../src/config/db');
const fs = require('fs');
const path = require('path');

describe('Appointment Module with Observer Pattern', () => {
  let db;
  let repo;
  let service;

  beforeAll(() => {
    db = Database.getInstance();
    const schemaSql = fs.readFileSync(path.join(__dirname, '../../db/schema.sql'), 'utf-8');
    db.exec(schemaSql);
    repo = new AppointmentRepository(db);
    service = new AppointmentService(repo, appointmentEvents);
  });

  afterAll(() => {
    Database.resetInstance();
  });

  beforeEach(() => {
    db.prepare('DELETE FROM appointments').run();
    db.prepare('DELETE FROM doctor_slots').run();
    db.prepare('DELETE FROM doctors').run();
    db.prepare('DELETE FROM patients').run();

    // Insert dummy patient and doctor
    db.prepare("INSERT INTO patients (id, name, phone, dob) VALUES (1, 'Test Patient', '01711223344', '1990-01-01')").run();
    db.prepare("INSERT INTO doctors (id, name, specialization, consultation_fee) VALUES (1, 'Dr. Smith', 'General', 40)").run();
    db.prepare("INSERT INTO doctor_slots (doctor_id, day_of_week, start_time, end_time) VALUES (1, 'Monday', '09:00', '09:30')").run();
  });

  it('should book an appointment and emit appointment.booked Observer event', (done) => {
    const eventHandler = jest.fn((payload) => {
      expect(payload.appointmentId).toBeDefined();
      expect(payload.patientId).toBe(1);
      expect(payload.date).toBe('2028-11-20');
      appointmentEvents.removeListener('appointment.booked', eventHandler);
      done();
    });
    appointmentEvents.on('appointment.booked', eventHandler);

    const appt = service.bookAppointment({
      patientId: 1,
      doctorId: 1,
      date: '2028-11-20',
      timeSlot: '09:00',
      reason: 'Routine Health Check',
    });

    expect(appt.id).toBeDefined();
    expect(appt.status).toBe('BOOKED');
  });

  it('should reject booking in past dates', () => {
    expect(() => {
      service.bookAppointment({
        patientId: 1,
        doctorId: 1,
        date: '2020-01-01',
        timeSlot: '09:00',
      });
    }).toThrow('Cannot book appointments in past dates');
  });

  it('should prevent double-booking the same doctor slot', () => {
    service.bookAppointment({
      patientId: 1,
      doctorId: 1,
      date: '2028-12-05',
      timeSlot: '09:00',
    });

    expect(() => {
      service.bookAppointment({
        patientId: 1,
        doctorId: 1,
        date: '2028-12-05',
        timeSlot: '09:00',
      });
    }).toThrow(/Slot already booked/);
  });

  it('should cancel appointment and emit appointment.cancelled event', (done) => {
    const appt = service.bookAppointment({
      patientId: 1,
      doctorId: 1,
      date: '2028-12-10',
      timeSlot: '09:00',
    });

    const cancelHandler = jest.fn((payload) => {
      expect(payload.appointmentId).toBe(appt.id);
      appointmentEvents.removeListener('appointment.cancelled', cancelHandler);
      done();
    });
    appointmentEvents.on('appointment.cancelled', cancelHandler);

    const cancelled = service.cancelAppointment(appt.id, 'Patient emergency');
    expect(cancelled.status).toBe('CANCELLED');
  });
});
