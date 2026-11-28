// src/routes/api/doctorRoutes.js — Doctor API endpoints
const express = require('express');
const router = express.Router();
const Database = require('../../config/db');
const DoctorRepository = require('../../repositories/doctorRepo');
const DoctorService = require('../../services/doctorService');

function getService() {
  const db = Database.getInstance();
  const repo = new DoctorRepository(db);
  return new DoctorService(repo);
}

// GET /api/doctors — List all doctors
router.get('/', (_req, res) => {
  try {
    const service = getService();
    const doctors = service.getAllDoctors();
    res.json({ success: true, count: doctors.length, data: doctors });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/doctors/:id — Get doctor details
router.get('/:id', (req, res) => {
  try {
    const service = getService();
    const doc = service.getDoctorById(Number(req.params.id));
    res.json({ success: true, data: doc });
  } catch (err) {
    const status = err.message === 'Doctor not found' ? 404 : 500;
    res.status(status).json({ success: false, error: err.message });
  }
});

// POST /api/doctors — Add doctor
router.post('/', (req, res) => {
  try {
    const service = getService();
    const created = service.createDoctor(req.body);
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// GET /api/doctors/:id/slots — Get doctor slots
router.get('/:id/slots', (req, res) => {
  try {
    const service = getService();
    const day = req.query.day;
    const slots = day
      ? service.getDoctorSlots(Number(req.params.id), day)
      : service.getAllDoctorSlots(Number(req.params.id));
    res.json({ success: true, data: slots });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// POST /api/doctors/:id/slots — Add available slot
router.post('/:id/slots', (req, res) => {
  try {
    const service = getService();
    const { dayOfWeek, startTime, endTime } = req.body;
    const slot = service.addDoctorSlot(Number(req.params.id), dayOfWeek, startTime, endTime);
    res.status(201).json({ success: true, data: slot });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

module.exports = router;
