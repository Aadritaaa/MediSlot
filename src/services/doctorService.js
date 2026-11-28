// src/services/doctorService.js — Doctor Service Layer

class DoctorService {
  /**
   * @param {import('../repositories/doctorRepo')} doctorRepo
   */
  constructor(doctorRepo) {
    this.doctorRepo = doctorRepo;
  }

  createDoctor(data) {
    if (!data.name || data.name.trim() === '') {
      throw new Error('Doctor name is required');
    }
    if (!data.specialization || data.specialization.trim() === '') {
      throw new Error('Specialization is required');
    }
    const fee = Number(data.consultation_fee);
    if (isNaN(fee) || fee < 0) {
      throw new Error('Consultation fee must be non-negative');
    }

    return this.doctorRepo.create({
      name: data.name.trim(),
      specialization: data.specialization.trim(),
      consultation_fee: fee,
      phone: data.phone ? data.phone.trim() : null,
      email: data.email ? data.email.trim() : null,
    });
  }

  getDoctorById(id) {
    const doc = this.doctorRepo.findById(id);
    if (!doc) {
      throw new Error('Doctor not found');
    }
    return doc;
  }

  getAllDoctors() {
    return this.doctorRepo.findAll();
  }

  addDoctorSlot(doctorId, dayOfWeek, startTime, endTime) {
    this.getDoctorById(doctorId); // Ensure exists
    const validDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    if (!validDays.includes(dayOfWeek)) {
      throw new Error('Invalid day of week');
    }
    return this.doctorRepo.addSlot(doctorId, dayOfWeek, startTime, endTime);
  }

  getDoctorSlots(doctorId, dayOfWeek) {
    this.getDoctorById(doctorId);
    return this.doctorRepo.getSlotsByDoctorAndDay(doctorId, dayOfWeek);
  }

  getAllDoctorSlots(doctorId) {
    this.getDoctorById(doctorId);
    return this.doctorRepo.getAllSlotsByDoctor(doctorId);
  }
}

module.exports = DoctorService;
