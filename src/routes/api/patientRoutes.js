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

/**
 * @openapi
 * /api/patients:
 *   get:
 *     tags: [Patients]
 *     summary: List all patients or search by name/phone
 *     parameters:
 *       - in: query
 *         name: q
 *         schema:
 *           type: string
 *         description: Search text (name or phone)
 *     responses:
 *       200:
 *         description: List of patients
 *       500:
 *         description: Server error
 */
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

/**
 * @openapi
 * /api/patients/{id}:
 *   get:
 *     tags: [Patients]
 *     summary: Get one patient by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Patient found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/Patient'
 *       404:
 *         description: Patient not found
 */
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

/**
 * @openapi
 * /api/patients:
 *   post:
 *     tags: [Patients]
 *     summary: Register a new patient
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, phone, dob]
 *             properties:
 *               name:
 *                 type: string
 *                 example: Rahim Uddin
 *               phone:
 *                 type: string
 *                 example: '01711223344'
 *               dob:
 *                 type: string
 *                 format: date
 *                 example: '1990-05-14'
 *               gender:
 *                 type: string
 *                 example: Male
 *               email:
 *                 type: string
 *                 example: rahim@example.com
 *               address:
 *                 type: string
 *                 example: Rajshahi
 *     responses:
 *       201:
 *         description: Patient created
 *       400:
 *         description: Validation error (missing name, invalid phone, missing date of birth)
 */
router.post('/', (req, res) => {
  try {
    const service = getService();
    const created = service.createPatient(req.body);
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

/**
 * @openapi
 * /api/patients/{id}:
 *   put:
 *     tags: [Patients]
 *     summary: Update a patient
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Patient'
 *     responses:
 *       200:
 *         description: Patient updated
 *       400:
 *         description: Validation error
 *       404:
 *         description: Patient not found
 */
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

/**
 * @openapi
 * /api/patients/{id}:
 *   delete:
 *     tags: [Patients]
 *     summary: Delete a patient
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Patient removed
 *       404:
 *         description: Patient not found
 */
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
