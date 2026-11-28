// src/docs/swagger.js — OpenAPI 3.0 specification for MediSlot
const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'MediSlot Clinic Appointment Management API',
      version: '1.0.0',
      description: 'RESTful API documentation for MediSlot clinic scheduling, patients, doctors, and billing.',
      contact: {
        name: 'Aadritaa',
        email: '2020aadritaayt@gmail.com',
      },
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Local Development Server',
      },
    ],
    components: {
      schemas: {
        Patient: {
          type: 'object',
          required: ['name', 'phone', 'dob'],
          properties: {
            id: { type: 'integer', example: 1 },
            name: { type: 'string', example: 'Jane Doe' },
            phone: { type: 'string', example: '01711223344' },
            email: { type: 'string', example: 'jane@example.com' },
            dob: { type: 'string', format: 'date', example: '1990-05-15' },
            gender: { type: 'string', enum: ['male', 'female', 'other'] },
            address: { type: 'string', example: '123 Baker Street' },
          },
        },
        Doctor: {
          type: 'object',
          required: ['name', 'specialization', 'consultation_fee'],
          properties: {
            id: { type: 'integer', example: 1 },
            name: { type: 'string', example: 'Dr. Sarah Connor' },
            specialization: { type: 'string', example: 'Cardiology' },
            consultation_fee: { type: 'number', example: 50.0 },
            phone: { type: 'string', example: '01711000001' },
            email: { type: 'string', example: 'sarah@clinic.com' },
          },
        },
      },
    },
  },
  apis: ['./src/routes/api/*.js'],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
