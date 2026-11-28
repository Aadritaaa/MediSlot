// src/services/notificationService.js — Notification Logging & Domain Event Subscriber
const { createNotifier } = require('../patterns/notificationFactory');

class NotificationService {
  /**
   * @param {import('better-sqlite3').Database} db
   * @param {import('../patterns/appointmentEvents')} eventEmitter
   */
  constructor(db, eventEmitter) {
    this.db = db;
    this.eventEmitter = eventEmitter;
  }

  notify(recipient, channel, message) {
    const notifier = createNotifier(channel);
    notifier.send(recipient, message);

    const stmt = this.db.prepare(`
      INSERT INTO notifications (recipient, channel, message, status)
      VALUES (?, ?, ?, 'SENT')
    `);
    const info = stmt.run(recipient, channel, message);
    return { id: info.lastInsertRowid, recipient, channel, message, status: 'SENT' };
  }

  initSubscribers() {
    if (!this.eventEmitter) return;

    this.eventEmitter.on('appointment.booked', (payload) => {
      // Find patient phone/email to notify
      const patient = this.db.prepare('SELECT * FROM patients WHERE id = ?').get(payload.patientId);
      if (patient && patient.phone) {
        this.notify(
          patient.phone,
          'sms',
          `Hello ${patient.name}, your appointment #${payload.appointmentId} is confirmed for ${payload.date} at ${payload.timeSlot}.`
        );
      }
    });

    this.eventEmitter.on('appointment.cancelled', (payload) => {
      const patient = this.db.prepare('SELECT * FROM patients WHERE id = ?').get(payload.patientId);
      if (patient && patient.phone) {
        this.notify(
          patient.phone,
          'sms',
          `Hello ${patient.name}, your appointment #${payload.appointmentId} has been cancelled. Reason: ${payload.reason}`
        );
      }
    });
  }
}

module.exports = NotificationService;
