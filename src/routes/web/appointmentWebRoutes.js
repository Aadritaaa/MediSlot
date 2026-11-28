// src/routes/web/appointmentWebRoutes.js — Web controller for appointments
const express = require('express');
const router = express.Router();
const Database = require('../../config/db');
const AppointmentRepository = require('../../repositories/appointmentRepo');
const AppointmentService = require('../../services/appointmentService');
const PatientRepository = require('../../repositories/patientRepo');
const DoctorRepository = require('../../repositories/doctorRepo');
const appointmentEvents = require('../../patterns/appointmentEvents');

function getContext() {
  const db = Database.getInstance();
  const apptRepo = new AppointmentRepository(db);
  const patientRepo = new PatientRepository(db);
  const doctorRepo = new DoctorRepository(db);
  const service = new AppointmentService(apptRepo, appointmentEvents);
  return { db, service, patientRepo, doctorRepo };
}

router.get('/', (_req, res) => {
  const { service } = getContext();
  const appointments = service.getAppointments();
  res.render('appointments/index', { appointments });
});

router.get('/new', (_req, res) => {
  const { patientRepo, doctorRepo } = getContext();
  const patients = patientRepo.findAll();
  const doctors = doctorRepo.findAll();
  res.render('appointments/new', { patients, doctors });
});

router.post('/', (req, res) => {
  try {
    const { service } = getContext();
    service.bookAppointment(req.body);
    req.flash('success', 'Appointment booked successfully');
    res.redirect('/appointments');
  } catch (err) {
    req.flash('error', err.message);
    res.redirect('/appointments/new');
  }
});

router.post('/:id/complete', (req, res) => {
  try {
    const { service } = getContext();
    service.completeAppointment(Number(req.params.id));
    req.flash('success', 'Appointment marked as completed');
  } catch (err) {
    req.flash('error', err.message);
  }
  res.redirect('/appointments');
});

router.post('/:id/cancel', (req, res) => {
  try {
    const { service } = getContext();
    service.cancelAppointment(Number(req.params.id), 'Cancelled via web interface');
    req.flash('success', 'Appointment cancelled');
  } catch (err) {
    req.flash('error', err.message);
  }
  res.redirect('/appointments');
});

module.exports = router;
