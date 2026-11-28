// src/routes/api/patientRoutes.js — Patient REST API router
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

// GET /api/patients — List or search
router.get('/', (req, res) => {
  try {
    const service = getService();
    const query = req.query.q;
    const patients = service.searchPatients(query);
    res.json({ success: true, count: patients.length, data: patients });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/patients/:id — Single patient
router.get('/:id', (req, res) => {
  try {
    const service = getService();
    const patient = service.getPatientById(Number(req.params.id));
    res.json({ success: true, data: patient });
  } catch (err) {
    const status = err.message === 'Patient not found' ? 404 : 500;
    res.status(status).json({ success: false, error: err.message });
  }
});

// POST /api/patients — Create patient
router.post('/', (req, res) => {
  try {
    const service = getService();
    const created = service.createPatient(req.body);
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// PUT /api/patients/:id — Update patient
router.put('/:id', (req, res) => {
  try {
    const service = getService();
    service.updatePatient(Number(req.params.id), req.body);
    const updated = service.getPatientById(Number(req.params.id));
    res.json({ success: true, data: updated });
  } catch (err) {
    const status = err.message === 'Patient not found' ? 404 : 400;
    res.status(status).json({ success: false, error: err.message });
  }
});

// DELETE /api/patients/:id — Delete patient
router.delete('/:id', (req, res) => {
  try {
    const service = getService();
    service.deletePatient(Number(req.params.id));
    res.json({ success: true, message: 'Patient removed successfully' });
  } catch (err) {
    const status = err.message === 'Patient not found' ? 404 : 500;
    res.status(status).json({ success: false, error: err.message });
  }
});

module.exports = router;
