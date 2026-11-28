// db/seed.js — Initial clinic seed data with admin credentials
const Database = require('../src/config/db');
const bcrypt = require('bcrypt');
const fs = require('fs');
const path = require('path');

function seedDatabase() {
  const db = Database.getInstance();

  // Initialize schema first
  const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf-8');
  db.exec(schema);

  console.log('Applying seed data...');

  // 1. Seed Users (Admin & Receptionist)
  const saltRounds = 10;
  const adminPasswordHash = bcrypt.hashSync('admin123', saltRounds);
  const receptionistPasswordHash = bcrypt.hashSync('recept123', saltRounds);

  const insertUser = db.prepare(
    'INSERT OR IGNORE INTO users (username, password_hash, role, full_name) VALUES (?, ?, ?, ?)'
  );
  insertUser.run('admin', adminPasswordHash, 'admin', 'System Administrator');
  insertUser.run('receptionist', receptionistPasswordHash, 'receptionist', 'Main Receptionist');

  // 2. Seed Doctors
  const insertDoctor = db.prepare(
    'INSERT OR IGNORE INTO doctors (id, name, specialization, consultation_fee, phone, email) VALUES (?, ?, ?, ?, ?, ?)'
  );
  insertDoctor.run(1, 'Dr. Sarah Connor', 'Cardiology', 50.0, '01711000001', 'sarah.connor@clinic.com');
  insertDoctor.run(2, 'Dr. Gregory House', 'Diagnostic Medicine', 80.0, '01711000002', 'greg.house@clinic.com');
  insertDoctor.run(3, 'Dr. John Watson', 'General Practice', 30.0, '01711000003', 'john.watson@clinic.com');

  // 3. Seed Doctor Weekly Slots
  const insertSlot = db.prepare(
    'INSERT OR IGNORE INTO doctor_slots (doctor_id, day_of_week, start_time, end_time) VALUES (?, ?, ?, ?)'
  );
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  const times = [
    { start: '09:00', end: '09:30' },
    { start: '09:30', end: '10:00' },
    { start: '10:00', end: '10:30' },
    { start: '10:30', end: '11:00' },
    { start: '11:00', end: '11:30' },
    { start: '14:00', end: '14:30' },
    { start: '14:30', end: '15:00' }
  ];

  [1, 2, 3].forEach((docId) => {
    days.forEach((day) => {
      times.forEach((t) => {
        insertSlot.run(docId, day, t.start, t.end);
      });
    });
  });

  // 4. Seed Patients
  const insertPatient = db.prepare(
    'INSERT OR IGNORE INTO patients (id, name, phone, email, dob, gender, address) VALUES (?, ?, ?, ?, ?, ?, ?)'
  );
  insertPatient.run(1, 'Alice Walker', '01811223344', 'alice@example.com', '1985-05-12', 'female', 'Block B, Green Road');
  insertPatient.run(2, 'Robert Green', '01922334455', 'robert@example.com', '1960-09-23', 'male', 'House 14, Lake View');
  insertPatient.run(3, 'Clara Oswald', '01733445566', 'clara@example.com', '1998-11-04', 'female', 'Central Avenue');

  console.log('Seed completed successfully!');
}

if (require.main === module) {
  seedDatabase();
}

module.exports = seedDatabase;
