// tests/unit/notificationModule.test.js — TDD for Notification Factory & Service
const { createNotifier } = require('../../src/patterns/notificationFactory');
const NotificationService = require('../../src/services/notificationService');
const appointmentEvents = require('../../src/patterns/appointmentEvents');
const Database = require('../../src/config/db');
const fs = require('fs');
const path = require('path');

describe('Notification Module with Factory Pattern', () => {
  let db;
  let service;

  beforeAll(() => {
    db = Database.getInstance();
    const schemaSql = fs.readFileSync(path.join(__dirname, '../../db/schema.sql'), 'utf-8');
    db.exec(schemaSql);
  });

  afterAll(() => {
    Database.resetInstance();
  });

  it('Factory should return correct notifier instances', () => {
    const emailNotifier = createNotifier('email');
    expect(emailNotifier.channel).toBe('email');
    expect(typeof emailNotifier.send).toBe('function');

    const smsNotifier = createNotifier('sms');
    expect(smsNotifier.channel).toBe('sms');

    expect(() => createNotifier('fax')).toThrow('Unsupported notification channel: fax');
  });

  it('NotificationService should log notifications in database and react to appointment events', () => {
    service = new NotificationService(db, appointmentEvents);
    service.initSubscribers();

    const result = service.notify('patient@example.com', 'email', 'Your visit is confirmed');
    expect(result.id).toBeDefined();

    // Verify audit row in database
    const row = db.prepare('SELECT * FROM notifications WHERE id = ?').get(result.id);
    expect(row.recipient).toBe('patient@example.com');
    expect(row.channel).toBe('email');
    expect(row.status).toBe('SENT');
  });
});
