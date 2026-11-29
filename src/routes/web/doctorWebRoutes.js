// src/routes/web/doctorWebRoutes.js — Web controller for doctor management pages
const express = require('express');
const router = express.Router();
const Database = require('../../config/db');
const DoctorRepository = require('../../repositories/doctorRepo');
const DoctorService = require('../../services/doctorService');

function getService() {
  const db = Database.getInstance();
  return new DoctorService(new DoctorRepository(db));
}

// GET /doctors — list doctors with their weekly slots
router.get('/', (_req, res) => {
  const service = getService();
  const doctors = service.getAllDoctors().map((d) => ({
    ...d,
    slots: service.getAllDoctorSlots(d.id),
  }));
  res.render('doctors/index', { doctors });
});

// POST /doctors — add a new doctor
router.post('/', (req, res) => {
  try {
    getService().createDoctor(req.body);
    req.flash('success', 'Doctor added successfully');
  } catch (err) {
    req.flash('error', err.message);
  }
  res.redirect('/doctors');
});

// POST /doctors/:id/slots — add an available weekly slot
router.post('/:id/slots', (req, res) => {
  try {
    const { dayOfWeek, startTime, endTime } = req.body;
    getService().addDoctorSlot(Number(req.params.id), dayOfWeek, startTime, endTime);
    req.flash('success', 'Slot added successfully');
  } catch (err) {
    req.flash('error', err.message);
  }
  res.redirect('/doctors');
});

module.exports = router;
