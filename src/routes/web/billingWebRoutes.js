// src/routes/web/billingWebRoutes.js — Web controller for billing, payments and reports
const express = require('express');
const router = express.Router();
const Database = require('../../config/db');
const BillingService = require('../../services/billingService');
const ReportService = require('../../services/reportService');

// GET /billing — invoices, appointments waiting for an invoice, and report summary
router.get('/', (_req, res) => {
  const db = Database.getInstance();
  const report = new ReportService(db);

  // completed appointments that do not have an invoice yet
  const unbilled = db
    .prepare(
      `SELECT a.id, a.date, a.time_slot, p.name AS patient_name, d.name AS doctor_name, d.consultation_fee
       FROM appointments a
       JOIN patients p ON a.patient_id = p.id
       JOIN doctors d ON a.doctor_id = d.id
       LEFT JOIN invoices i ON i.appointment_id = a.id
       WHERE a.status = 'COMPLETED' AND i.id IS NULL
       ORDER BY a.date DESC`
    )
    .all();

  const invoices = db
    .prepare(
      `SELECT i.*, p.name AS patient_name, d.name AS doctor_name
       FROM invoices i
       JOIN appointments a ON i.appointment_id = a.id
       JOIN patients p ON a.patient_id = p.id
       JOIN doctors d ON a.doctor_id = d.id
       ORDER BY i.id DESC`
    )
    .all();

  res.render('billing/index', {
    unbilled,
    invoices,
    summary: report.getRevenueSummary(),
    doctorReport: report.getDoctorAppointmentsReport(),
  });
});

// POST /billing/invoices — generate an invoice using a discount Strategy
router.post('/invoices', (req, res) => {
  try {
    const service = new BillingService(Database.getInstance());
    service.generateInvoice(Number(req.body.appointmentId), req.body.discountType || 'NONE');
    req.flash('success', 'Invoice generated');
  } catch (err) {
    req.flash('error', err.message);
  }
  res.redirect('/billing');
});

// POST /billing/invoices/:id/pay — pay through the payment gateway Adapter
router.post('/invoices/:id/pay', async (req, res) => {
  try {
    const service = new BillingService(Database.getInstance());
    const payment = await service.settleInvoice(Number(req.params.id));
    req.flash('success', `Payment successful (ref: ${payment.transaction_ref})`);
  } catch (err) {
    req.flash('error', err.message);
  }
  res.redirect('/billing');
});

module.exports = router;
