-- db/schema.sql — SQLite Database Schema for MediSlot Clinic System

PRAGMA foreign_keys = ON;

-- 1. Users Table (Staff: Admins & Receptionists)
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK(role IN ('admin', 'receptionist')),
  full_name TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 2. Patients Table
CREATE TABLE IF NOT EXISTS patients (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  dob DATE NOT NULL,
  gender TEXT CHECK(gender IN ('male', 'female', 'other')),
  address TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 3. Doctors Table
CREATE TABLE IF NOT EXISTS doctors (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  specialization TEXT NOT NULL,
  consultation_fee REAL NOT NULL CHECK(consultation_fee >= 0),
  phone TEXT,
  email TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 4. Doctor Available Weekly Slots Table
CREATE TABLE IF NOT EXISTS doctor_slots (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  doctor_id INTEGER NOT NULL,
  day_of_week TEXT NOT NULL CHECK(day_of_week IN ('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday')),
  start_time TEXT NOT NULL, -- e.g. "09:00"
  end_time TEXT NOT NULL,   -- e.g. "09:30"
  FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE,
  UNIQUE(doctor_id, day_of_week, start_time)
);

-- 5. Appointments Table
CREATE TABLE IF NOT EXISTS appointments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  patient_id INTEGER NOT NULL,
  doctor_id INTEGER NOT NULL,
  date DATE NOT NULL,        -- e.g. "2026-11-30"
  time_slot TEXT NOT NULL,   -- e.g. "09:00"
  status TEXT NOT NULL DEFAULT 'BOOKED' CHECK(status IN ('BOOKED', 'COMPLETED', 'CANCELLED')),
  reason TEXT,
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
  FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE
);

-- Enforce no double-booking for the same doctor, date, and slot unless cancelled
CREATE UNIQUE INDEX IF NOT EXISTS idx_appointments_no_double_booking
ON appointments(doctor_id, date, time_slot)
WHERE status != 'CANCELLED';

-- 6. Invoices Table
CREATE TABLE IF NOT EXISTS invoices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  appointment_id INTEGER UNIQUE NOT NULL,
  subtotal REAL NOT NULL,
  discount_type TEXT NOT NULL DEFAULT 'NONE',
  discount_amount REAL NOT NULL DEFAULT 0.0,
  total REAL NOT NULL,
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK(status IN ('PENDING', 'PAID', 'FAILED')),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE CASCADE
);

-- 7. Payments Table
CREATE TABLE IF NOT EXISTS payments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  invoice_id INTEGER NOT NULL,
  amount REAL NOT NULL,
  payment_method TEXT NOT NULL,
  transaction_ref TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('SUCCESS', 'FAILED')),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE
);

-- 8. Notifications Log Table
CREATE TABLE IF NOT EXISTS notifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  recipient TEXT NOT NULL,
  channel TEXT NOT NULL CHECK(channel IN ('email', 'sms')),
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'SENT',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
