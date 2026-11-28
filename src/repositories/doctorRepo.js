// src/repositories/doctorRepo.js — Doctor & Slot Repository

class DoctorRepository {
  /**
   * @param {import('better-sqlite3').Database} db
   */
  constructor(db) {
    this.db = db;
  }

  create(doctor) {
    const stmt = this.db.prepare(`
      INSERT INTO doctors (name, specialization, consultation_fee, phone, email)
      VALUES (?, ?, ?, ?, ?)
    `);
    const info = stmt.run(
      doctor.name,
      doctor.specialization,
      doctor.consultation_fee,
      doctor.phone || null,
      doctor.email || null
    );
    return { id: info.lastInsertRowid, ...doctor };
  }

  findById(id) {
    const stmt = this.db.prepare('SELECT * FROM doctors WHERE id = ?');
    return stmt.get(id);
  }

  findAll() {
    const stmt = this.db.prepare('SELECT * FROM doctors ORDER BY name ASC');
    return stmt.all();
  }

  addSlot(doctorId, dayOfWeek, startTime, endTime) {
    const stmt = this.db.prepare(`
      INSERT INTO doctor_slots (doctor_id, day_of_week, start_time, end_time)
      VALUES (?, ?, ?, ?)
    `);
    const info = stmt.run(doctorId, dayOfWeek, startTime, endTime);
    return { id: info.lastInsertRowid, doctorId, dayOfWeek, startTime, endTime };
  }

  getSlotsByDoctorAndDay(doctorId, dayOfWeek) {
    const stmt = this.db.prepare(`
      SELECT * FROM doctor_slots
      WHERE doctor_id = ? AND day_of_week = ?
      ORDER BY start_time ASC
    `);
    return stmt.all(doctorId, dayOfWeek);
  }

  getAllSlotsByDoctor(doctorId) {
    const stmt = this.db.prepare(`
      SELECT * FROM doctor_slots
      WHERE doctor_id = ?
      ORDER BY day_of_week, start_time ASC
    `);
    return stmt.all(doctorId);
  }
}

module.exports = DoctorRepository;
