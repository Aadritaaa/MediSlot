// src/repositories/patientRepo.js — Patient Data Access Layer (Repository Pattern)

class PatientRepository {
  /**
   * @param {import('better-sqlite3').Database} db
   */
  constructor(db) {
    this.db = db;
  }

  create(patient) {
    const stmt = this.db.prepare(`
      INSERT INTO patients (name, phone, email, dob, gender, address)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    const info = stmt.run(
      patient.name,
      patient.phone,
      patient.email || null,
      patient.dob,
      patient.gender || null,
      patient.address || null
    );
    return { id: info.lastInsertRowid, ...patient };
  }

  findById(id) {
    const stmt = this.db.prepare('SELECT * FROM patients WHERE id = ?');
    return stmt.get(id);
  }

  findAll() {
    const stmt = this.db.prepare('SELECT * FROM patients ORDER BY name ASC');
    return stmt.all();
  }

  search(term) {
    const wildcard = `%${term}%`;
    const stmt = this.db.prepare(`
      SELECT * FROM patients 
      WHERE name LIKE ? OR phone LIKE ?
      ORDER BY name ASC
    `);
    return stmt.all(wildcard, wildcard);
  }

  update(id, updates) {
    const fields = [];
    const values = [];

    for (const [key, val] of Object.entries(updates)) {
      if (['name', 'phone', 'email', 'dob', 'gender', 'address'].includes(key)) {
        fields.push(`${key} = ?`);
        values.push(val);
      }
    }

    if (fields.length === 0) return false;

    fields.push('updated_at = CURRENT_TIMESTAMP');
    values.push(id);

    const stmt = this.db.prepare(`
      UPDATE patients SET ${fields.join(', ')} WHERE id = ?
    `);
    const info = stmt.run(...values);
    return info.changes > 0;
  }

  delete(id) {
    const stmt = this.db.prepare('DELETE FROM patients WHERE id = ?');
    const info = stmt.run(id);
    return info.changes > 0;
  }
}

module.exports = PatientRepository;
