// src/patterns/appointmentEvents.js — Observer Pattern (EventEmitter for Domain Events)
const EventEmitter = require('events');

class AppointmentEventEmitter extends EventEmitter {}

// Shared singleton event bus instance
const appointmentEvents = new AppointmentEventEmitter();

module.exports = appointmentEvents;
