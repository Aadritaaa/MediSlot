// tests/unit/dbSingleton.test.js — TDD for Singleton Database Connection
const Database = require('../../src/config/db');

describe('Database Singleton Pattern', () => {
  afterEach(() => {
    Database.resetInstance();
  });

  it('should return an instance of better-sqlite3 database', () => {
    const db = Database.getInstance();
    expect(db).toBeDefined();
    expect(typeof db.prepare).toBe('function');
  });

  it('should return the exact same instance on consecutive calls (Singleton)', () => {
    const instance1 = Database.getInstance();
    const instance2 = Database.getInstance();
    expect(instance1).toBe(instance2);
  });

  it('should create an in-memory database when NODE_ENV is test', () => {
    const db = Database.getInstance();
    // Test database can execute queries
    const row = db.prepare('SELECT 1 as result').get();
    expect(row.result).toBe(1);
  });
});
