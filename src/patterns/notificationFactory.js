// src/patterns/notificationFactory.js — Factory Method Pattern for Notifiers

class EmailNotifier {
  constructor() {
    this.channel = 'email';
  }

  send(recipient, message) {
    // In production, integrate SendGrid/Nodemailer. Mocked here for deterministic testing.
    console.log(`[EmailNotifier] To: ${recipient} | Body: ${message}`);
    return { success: true, channel: 'email', recipient, deliveredAt: new Date().toISOString() };
  }
}

class SmsNotifier {
  constructor() {
    this.channel = 'sms';
  }

  send(recipient, message) {
    // In production, integrate Twilio. Mocked here for deterministic testing.
    console.log(`[SmsNotifier] To: ${recipient} | Body: ${message}`);
    return { success: true, channel: 'sms', recipient, deliveredAt: new Date().toISOString() };
  }
}

/**
 * Factory Method to create the appropriate Notifier instance
 * @param {'email'|'sms'} channel
 */
function createNotifier(channel) {
  switch (channel.toLowerCase()) {
    case 'email':
      return new EmailNotifier();
    case 'sms':
      return new SmsNotifier();
    default:
      throw new Error(`Unsupported notification channel: ${channel}`);
  }
}

module.exports = {
  createNotifier,
  EmailNotifier,
  SmsNotifier,
};
