// src/repositories/appointmentRepo.js — Appointment Data Access Layer

class AppointmentRepository {
  /**
   * @param {import('better-sqlite3').Database} db
   */
  constructor(db) {
    this.db = db;
  }

  create(appointment) {
    const stmt = this.db.prepare(`
      INSERT INTO appointments (patient_id, doctor_id, date, time_slot, status, reason, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    const info = stmt.run(
      appointment.patientId,
      appointment.doctorId,
      appointment.date,
      appointment.timeSlot,
      appointment.status || 'BOOKED',
      appointment.reason || null,
      appointment.notes || null
    );
    return { id: info.lastInsertRowid, ...appointment };
  }

  findById(id) {
    const stmt = this.db.prepare(`
      SELECT a.*, p.name as patient_name, p.phone as patient_phone,
             d.name as doctor_name, d.specialization as doctor_specialization, d.consultation_fee
      FROM appointments a
      JOIN patients p ON a.patient_id = p.id
      JOIN doctors d ON a.doctor_id = d.id
      WHERE a.id = ?
    `);
    return stmt.get(id);
  }

  findAll(filters = {}) {
    let query = `
      SELECT a.*, p.name as patient_name, p.phone as patient_phone,
             d.name as doctor_name, d.specialization as doctor_specialization, d.consultation_fee
      FROM appointments a
      JOIN patients p ON a.patient_id = p.id
      JOIN doctors d ON a.doctor_id = d.id
    `;
    const conditions = [];
    const params = [];

    if (filters.doctorId) {
      conditions.push('a.doctor_id = ?');
      params.push(filters.doctorId);
    }
    if (filters.date) {
      conditions.push('a.date = ?');
      params.push(filters.date);
    }
    if (filters.status) {
      conditions.push('a.status = ?');
      params.push(filters.status);
    }

    if (conditions.length > 0) {
      query += ` WHERE ${conditions.join(' AND ')}`;
    }

    query += ' ORDER BY a.date DESC, a.time_slot ASC';
    return this.db.prepare(query).all(...params);
  }

  updateStatus(id, status, notes = null) {
    let stmt;
    if (notes) {
      stmt = this.db.prepare('UPDATE appointments SET status = ?, notes = ? WHERE id = ?');
      stmt.run(status, notes, id);
    } else {
      stmt = this.db.prepare('UPDATE appointments SET status = ? WHERE id = ?');
      stmt.run(status, id);
    }
    return this.findById(id);
  }

  findBySlot(doctorId, date, timeSlot) {
    const stmt = this.db.prepare(`
      SELECT * FROM appointments
      WHERE doctor_id = ? AND date = ? AND time_slot = ? AND status != 'CANCELLED'
    `);
    return stmt.get(doctorId, date, timeSlot);
  }
}

module.exports = AppointmentRepository;
