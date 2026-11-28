// src/services/billingService.js — Invoicing & Billing Orchestration
const { getDiscountStrategy } = require('../patterns/discountStrategies');
const { PaymentGatewayAdapter } = require('../patterns/paymentAdapter');

class BillingService {
  /**
   * @param {import('better-sqlite3').Database} db
   * @param {import('../patterns/paymentAdapter').PaymentGatewayAdapter} paymentAdapter
   */
  constructor(db, paymentAdapter = new PaymentGatewayAdapter()) {
    this.db = db;
    this.paymentAdapter = paymentAdapter;
  }

  generateInvoice(appointmentId, discountType = 'NONE') {
    const appt = this.db.prepare(`
      SELECT a.*, d.consultation_fee
      FROM appointments a
      JOIN doctors d ON a.doctor_id = d.id
      WHERE a.id = ?
    `).get(appointmentId);

    if (!appt) {
      throw new Error('Appointment not found');
    }

    const subtotal = appt.consultation_fee;
    const strategy = getDiscountStrategy(discountType);
    const discountAmount = strategy.calculateDiscount(subtotal);
    const total = strategy.calculateTotal(subtotal);

    // Insert invoice
    const stmt = this.db.prepare(`
      INSERT INTO invoices (appointment_id, subtotal, discount_type, discount_amount, total, status)
      VALUES (?, ?, ?, ?, ?, 'PENDING')
    `);
    const info = stmt.run(appointmentId, subtotal, discountType, discountAmount, total);

    return this.db.prepare('SELECT * FROM invoices WHERE id = ?').get(info.lastInsertRowid);
  }

  async settleInvoice(invoiceId, paymentMethod = 'CreditCard') {
    const invoice = this.db.prepare('SELECT * FROM invoices WHERE id = ?').get(invoiceId);
    if (!invoice) {
      throw new Error('Invoice not found');
    }
    if (invoice.status === 'PAID') {
      throw new Error('Invoice has already been paid');
    }

    // Call adapter
    const transaction = await this.paymentAdapter.processPayment(invoice.total, `INV-${invoice.id}`);

    if (!transaction.success) {
      this.db.prepare("UPDATE invoices SET status = 'FAILED' WHERE id = ?").run(invoiceId);
      throw new Error(`Payment processing failed: ${transaction.error}`);
    }

    // Record payment & update status
    const paymentStmt = this.db.prepare(`
      INSERT INTO payments (invoice_id, amount, payment_method, transaction_ref, status)
      VALUES (?, ?, ?, ?, 'SUCCESS')
    `);
    const payInfo = paymentStmt.run(invoiceId, invoice.total, paymentMethod, transaction.transactionRef);

    this.db.prepare("UPDATE invoices SET status = 'PAID' WHERE id = ?").run(invoiceId);

    return this.db.prepare('SELECT * FROM payments WHERE id = ?').get(payInfo.lastInsertRowid);
  }

  getInvoiceById(id) {
    const inv = this.db.prepare(`
      SELECT i.*, a.date, a.time_slot, p.name as patient_name, d.name as doctor_name
      FROM invoices i
      JOIN appointments a ON i.appointment_id = a.id
      JOIN patients p ON a.patient_id = p.id
      JOIN doctors d ON a.doctor_id = d.id
      WHERE i.id = ?
    `).get(id);

    if (!inv) throw new Error('Invoice not found');
    return inv;
  }
}

module.exports = BillingService;
