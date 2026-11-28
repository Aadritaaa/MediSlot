// tests/unit/billingModule.test.js — TDD for Strategy Discounts & Payment Gateway Adapter
const {
  NoDiscountStrategy,
  SeniorCitizenDiscountStrategy,
  FollowUpDiscountStrategy,
  getDiscountStrategy,
} = require('../../src/patterns/discountStrategies');
const { PaymentGatewayAdapter, FakePayGatewaySDK } = require('../../src/patterns/paymentAdapter');
const BillingService = require('../../src/services/billingService');
const Database = require('../../src/config/db');
const fs = require('fs');
const path = require('path');

describe('Billing Module (Strategy & Adapter Patterns)', () => {
  let db;
  let billingService;
  let mockAdapter;

  beforeAll(() => {
    db = Database.getInstance();
    const schemaSql = fs.readFileSync(path.join(__dirname, '../../db/schema.sql'), 'utf-8');
    db.exec(schemaSql);
  });

  afterAll(() => {
    Database.resetInstance();
  });

  describe('1. Strategy Pattern: Discount Calculation', () => {
    it('NoDiscountStrategy should apply 0% discount', () => {
      const strategy = new NoDiscountStrategy();
      expect(strategy.calculateDiscount(100)).toBe(0);
      expect(strategy.calculateTotal(100)).toBe(100);
    });

    it('SeniorCitizenDiscountStrategy should apply 15% discount', () => {
      const strategy = new SeniorCitizenDiscountStrategy();
      expect(strategy.calculateDiscount(100)).toBe(15);
      expect(strategy.calculateTotal(100)).toBe(85);
    });

    it('FollowUpDiscountStrategy should apply 20% discount', () => {
      const strategy = new FollowUpDiscountStrategy();
      expect(strategy.calculateDiscount(100)).toBe(20);
      expect(strategy.calculateTotal(100)).toBe(80);
    });

    it('getDiscountStrategy factory should resolve strategy by name', () => {
      expect(getDiscountStrategy('SENIOR')).toBeInstanceOf(SeniorCitizenDiscountStrategy);
      expect(getDiscountStrategy('FOLLOW_UP')).toBeInstanceOf(FollowUpDiscountStrategy);
      expect(getDiscountStrategy('UNKNOWN')).toBeInstanceOf(NoDiscountStrategy);
    });
  });

  describe('2. Adapter Pattern: Payment Processing', () => {
    it('PaymentGatewayAdapter should adapt FakePayGatewaySDK to standard interface', async () => {
      const sdk = new FakePayGatewaySDK();
      const adapter = new PaymentGatewayAdapter(sdk);

      const result = await adapter.processPayment(50, 'INV-1001');
      expect(result.success).toBe(true);
      expect(result.transactionRef).toMatch(/^TXN-/);
    });
  });

  describe('3. BillingService Unit Tests with Mocked Adapter', () => {
    beforeEach(() => {
      mockAdapter = {
        processPayment: jest.fn(),
      };
      billingService = new BillingService(db, mockAdapter);

      db.prepare('DELETE FROM payments').run();
      db.prepare('DELETE FROM invoices').run();
      db.prepare('DELETE FROM appointments').run();
      db.prepare('DELETE FROM doctors').run();
      db.prepare('DELETE FROM patients').run();

      db.prepare("INSERT INTO patients (id, name, phone, dob) VALUES (1, 'Alice', '01711223344', '1950-01-01')").run();
      db.prepare("INSERT INTO doctors (id, name, specialization, consultation_fee) VALUES (1, 'Dr. House', 'Diagnostics', 100)").run();
      db.prepare("INSERT INTO appointments (id, patient_id, doctor_id, date, time_slot, status) VALUES (1, 1, 1, '2026-12-01', '09:00', 'COMPLETED')").run();
    });

    it('should generate an invoice with SeniorCitizen discount strategy', () => {
      const invoice = billingService.generateInvoice(1, 'SENIOR');
      expect(invoice.subtotal).toBe(100);
      expect(invoice.discount_amount).toBe(15);
      expect(invoice.total).toBe(85);
      expect(invoice.status).toBe('PENDING');
    });

    it('should process payment successfully and update invoice to PAID', async () => {
      const invoice = billingService.generateInvoice(1, 'SENIOR');

      mockAdapter.processPayment.mockResolvedValue({
        success: true,
        transactionRef: 'TXN-TEST-12345',
      });

      const payment = await billingService.settleInvoice(invoice.id, 'CreditCard');
      expect(payment.status).toBe('SUCCESS');
      expect(payment.transaction_ref).toBe('TXN-TEST-12345');

      const updatedInv = db.prepare('SELECT * FROM invoices WHERE id = ?').get(invoice.id);
      expect(updatedInv.status).toBe('PAID');
    });

    it('should mark invoice as FAILED when payment adapter returns failure', async () => {
      const invoice = billingService.generateInvoice(1, 'NONE');

      mockAdapter.processPayment.mockResolvedValue({
        success: false,
        error: 'Insufficient funds',
      });

      await expect(billingService.settleInvoice(invoice.id, 'DebitCard')).rejects.toThrow('Payment processing failed: Insufficient funds');

      const updatedInv = db.prepare('SELECT * FROM invoices WHERE id = ?').get(invoice.id);
      expect(updatedInv.status).toBe('FAILED');
    });
  });
});
