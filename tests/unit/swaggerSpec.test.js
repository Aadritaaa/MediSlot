// tests/unit/swaggerSpec.test.js — Verify Swagger/OpenAPI spec generation
const swaggerSpec = require('../../src/docs/swagger');

describe('Swagger / OpenAPI 3.0 Documentation', () => {
  it('should generate a valid OpenAPI 3.0 specification object', () => {
    expect(swaggerSpec.openapi).toBe('3.0.0');
    expect(swaggerSpec.info.title).toContain('MediSlot');
    expect(swaggerSpec.components.schemas.Patient).toBeDefined();
    expect(swaggerSpec.components.schemas.Doctor).toBeDefined();
  });

  it('should document every API route', () => {
    const paths = swaggerSpec.paths;
    expect(Object.keys(paths)).toEqual(
      expect.arrayContaining([
        '/api/patients',
        '/api/patients/{id}',
        '/api/doctors',
        '/api/doctors/{id}',
        '/api/doctors/{id}/slots',
      ])
    );
    expect(paths['/api/patients']).toHaveProperty('get');
    expect(paths['/api/patients']).toHaveProperty('post');
    expect(paths['/api/patients/{id}']).toHaveProperty('put');
    expect(paths['/api/patients/{id}']).toHaveProperty('delete');
    expect(paths['/api/doctors/{id}/slots']).toHaveProperty('post');
  });
});
