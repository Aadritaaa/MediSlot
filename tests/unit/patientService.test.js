// tests/unit/patientService.test.js — TDD for PatientService with Mocked Repository
const PatientService = require('../../src/services/patientService');

describe('PatientService (Unit Tests with Mocked Repo)', () => {
  let service;
  let mockRepo;

  beforeEach(() => {
    mockRepo = {
      create: jest.fn(),
      findById: jest.fn(),
      findAll: jest.fn(),
      search: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };
    service = new PatientService(mockRepo);
  });

  it('should successfully create a valid patient', () => {
    const validData = {
      name: 'John Smith',
      phone: '01711223344',
      dob: '1990-05-15',
      gender: 'male',
    };
    mockRepo.create.mockReturnValue({ id: 10, ...validData });

    const result = service.createPatient(validData);
    expect(result.id).toBe(10);
    expect(mockRepo.create).toHaveBeenCalledWith(validData);
  });

  it('should throw an error if patient name is missing or empty', () => {
    expect(() => {
      service.createPatient({ phone: '01711223344', dob: '1990-05-15' });
    }).toThrow('Patient name is required');
  });

  it('should throw an error if phone format is invalid', () => {
    expect(() => {
      service.createPatient({ name: 'John Doe', phone: '123-bad-phone', dob: '1990-05-15' });
    }).toThrow('Invalid phone number format');
  });

  it('should throw an error if date of birth is missing', () => {
    expect(() => {
      service.createPatient({ name: 'John Doe', phone: '01711223344' });
    }).toThrow('Date of birth is required');
  });

  it('should search patients via repository', () => {
    mockRepo.search.mockReturnValue([{ id: 1, name: 'Alice' }]);
    const results = service.searchPatients('alice');
    expect(results.length).toBe(1);
    expect(mockRepo.search).toHaveBeenCalledWith('alice');
  });

  it('should throw error when finding non-existent patient', () => {
    mockRepo.findById.mockReturnValue(undefined);
    expect(() => {
      service.getPatientById(999);
    }).toThrow('Patient not found');
  });
});
