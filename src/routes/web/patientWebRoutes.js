// src/routes/web/patientWebRoutes.js — Web controller for Patient EJS views
const express = require('express');
const router = express.Router();
const Database = require('../../config/db');
const PatientRepository = require('../../repositories/patientRepo');
const PatientService = require('../../services/patientService');

function getService() {
  const db = Database.getInstance();
  const repo = new PatientRepository(db);
  return new PatientService(repo);
}

// GET /patients — View all patients / search
router.get('/', (req, res) => {
  const service = getService();
  const query = req.query.q || '';
  const patients = service.searchPatients(query);
  res.render('patients/index', { patients, query });
});

// GET /patients/new — New patient form
router.get('/new', (_req, res) => {
  res.render('patients/new');
});

// POST /patients — Create patient form submit
router.post('/', (req, res) => {
  try {
    const service = getService();
    service.createPatient(req.body);
    req.flash('success', 'Patient registered successfully');
    res.redirect('/patients');
  } catch (err) {
    req.flash('error', err.message);
    res.redirect('/patients/new');
  }
});

module.exports = router;
