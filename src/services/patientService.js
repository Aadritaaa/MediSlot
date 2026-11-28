// src/services/patientService.js — Patient Domain Logic Service

class PatientService {
  /**
   * @param {import('../repositories/patientRepo')} patientRepo
   */
  constructor(patientRepo) {
    this.patientRepo = patientRepo;
  }

  createPatient(data) {
    if (!data.name || data.name.trim() === '') {
      throw new Error('Patient name is required');
    }

    if (!data.phone || !/^[0-9+() -]{7,20}$/.test(data.phone.trim())) {
      throw new Error('Invalid phone number format');
    }

    if (!data.dob) {
      throw new Error('Date of birth is required');
    }

    const cleanedData = {
      name: data.name.trim(),
      phone: data.phone.trim(),
      ...(data.email ? { email: data.email.trim() } : {}),
      dob: data.dob,
      ...(data.gender ? { gender: data.gender } : {}),
      ...(data.address ? { address: data.address.trim() } : {}),
    };

    return this.patientRepo.create(cleanedData);
  }

  getPatientById(id) {
    const patient = this.patientRepo.findById(id);
    if (!patient) {
      throw new Error('Patient not found');
    }
    return patient;
  }

  getAllPatients() {
    return this.patientRepo.findAll();
  }

  searchPatients(term) {
    if (!term || term.trim() === '') {
      return this.getAllPatients();
    }
    return this.patientRepo.search(term.trim());
  }

  updatePatient(id, updates) {
    this.getPatientById(id); // Ensure patient exists
    if (updates.phone && !/^[0-9+() -]{7,20}$/.test(updates.phone.trim())) {
      throw new Error('Invalid phone number format');
    }
    return this.patientRepo.update(id, updates);
  }

  deletePatient(id) {
    this.getPatientById(id); // Ensure patient exists
    return this.patientRepo.delete(id);
  }
}

module.exports = PatientService;
