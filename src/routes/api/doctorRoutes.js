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

/**
 * @openapi
 * /api/doctors:
 *   get:
 *     tags: [Doctors]
 *     summary: List all doctors
 *     responses:
 *       200:
 *         description: List of doctors
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 count:
 *                   type: integer
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Doctor'
 */
router.get('/', (_req, res) => {
  try {
    const service = getService();
    const doctors = service.getAllDoctors();
    res.json({ success: true, count: doctors.length, data: doctors });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * @openapi
 * /api/doctors/{id}:
 *   get:
 *     tags: [Doctors]
 *     summary: Get one doctor by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Doctor found
 *       404:
 *         description: Doctor not found
 */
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

/**
 * @openapi
 * /api/doctors:
 *   post:
 *     tags: [Doctors]
 *     summary: Add a new doctor
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Doctor'
 *     responses:
 *       201:
 *         description: Doctor created
 *       400:
 *         description: Validation error
 */
router.post('/', (req, res) => {
  try {
    const service = getService();
    const created = service.createDoctor(req.body);
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

/**
 * @openapi
 * /api/doctors/{id}/slots:
 *   get:
 *     tags: [Doctors]
 *     summary: Get a doctor's available slots
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *       - in: query
 *         name: day
 *         schema:
 *           type: string
 *           example: Monday
 *         description: Filter by day of week
 *     responses:
 *       200:
 *         description: List of slots
 *       400:
 *         description: Invalid request
 */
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

/**
 * @openapi
 * /api/doctors/{id}/slots:
 *   post:
 *     tags: [Doctors]
 *     summary: Add an available time slot for a doctor
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [dayOfWeek, startTime, endTime]
 *             properties:
 *               dayOfWeek:
 *                 type: string
 *                 example: Monday
 *               startTime:
 *                 type: string
 *                 example: '09:00'
 *               endTime:
 *                 type: string
 *                 example: '12:00'
 *     responses:
 *       201:
 *         description: Slot added
 *       400:
 *         description: Validation error
 */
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
