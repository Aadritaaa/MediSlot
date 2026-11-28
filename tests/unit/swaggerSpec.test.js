// tests/unit/swaggerSpec.test.js — Verify Swagger/OpenAPI spec generation
const swaggerSpec = require('../../src/docs/swagger');

describe('Swagger / OpenAPI 3.0 Documentation', () => {
  it('should generate a valid OpenAPI 3.0 specification object', () => {
    expect(swaggerSpec.openapi).toBe('3.0.0');
    expect(swaggerSpec.info.title).toContain('MediSlot');
    expect(swaggerSpec.components.schemas.Patient).toBeDefined();
    expect(swaggerSpec.components.schemas.Doctor).toBeDefined();
  });
});
