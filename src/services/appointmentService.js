// src/services/appointmentService.js — Appointment Domain Logic & Observer Trigger

class AppointmentService {
  /**
   * @param {import('../repositories/appointmentRepo')} appointmentRepo
   * @param {import('../patterns/appointmentEvents')} eventEmitter
   */
  constructor(appointmentRepo, eventEmitter) {
    this.appointmentRepo = appointmentRepo;
    this.eventEmitter = eventEmitter;
  }

  bookAppointment(data) {
    if (!data.patientId || !data.doctorId || !data.date || !data.timeSlot) {
      throw new Error('Patient, doctor, date, and time slot are required');
    }

    const todayStr = new Date().toISOString().split('T')[0];
    if (data.date < todayStr) {
      throw new Error('Cannot book appointments in past dates');
    }

    // Check double booking
    const existing = this.appointmentRepo.findBySlot(data.doctorId, data.date, data.timeSlot);
    if (existing) {
      throw new Error('Slot already booked for this doctor and time');
    }

    const appointment = this.appointmentRepo.create({
      patientId: Number(data.patientId),
      doctorId: Number(data.doctorId),
      date: data.date,
      timeSlot: data.timeSlot,
      status: 'BOOKED',
      reason: data.reason || null,
    });

    // Observer Pattern: notify all subscribers without tight coupling
    if (this.eventEmitter) {
      this.eventEmitter.emit('appointment.booked', {
        appointmentId: appointment.id,
        patientId: appointment.patientId,
        doctorId: appointment.doctorId,
        date: appointment.date,
        timeSlot: appointment.timeSlot,
      });
    }

    return appointment;
  }

  cancelAppointment(id, reason = 'Cancelled by user') {
    const existing = this.appointmentRepo.findById(id);
    if (!existing) {
      throw new Error('Appointment not found');
    }
    if (existing.status === 'COMPLETED') {
      throw new Error('Cannot cancel a completed appointment');
    }

    const updated = this.appointmentRepo.updateStatus(id, 'CANCELLED', reason);

    // Observer Pattern: emit cancellation event
    if (this.eventEmitter) {
      this.eventEmitter.emit('appointment.cancelled', {
        appointmentId: updated.id,
        patientId: updated.patient_id,
        doctorId: updated.doctor_id,
        date: updated.date,
        reason,
      });
    }

    return updated;
  }

  completeAppointment(id) {
    const existing = this.appointmentRepo.findById(id);
    if (!existing) {
      throw new Error('Appointment not found');
    }
    return this.appointmentRepo.updateStatus(id, 'COMPLETED');
  }

  getAppointments(filters = {}) {
    return this.appointmentRepo.findAll(filters);
  }

  getAppointmentById(id) {
    const appt = this.appointmentRepo.findById(id);
    if (!appt) {
      throw new Error('Appointment not found');
    }
    return appt;
  }
}

module.exports = AppointmentService;
