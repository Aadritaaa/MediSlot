// src/config/db.js — Singleton Pattern for SQLite Database Connection
const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

class DatabaseConnection {
  static #instance = null;

  /**
   * Private constructor to prevent direct new DatabaseConnection() calls
   */
  constructor() {
    throw new Error('Use DatabaseConnection.getInstance() instead of new.');
  }

  /**
   * Retrieves the Singleton Database instance
   * @returns {Database.Database} better-sqlite3 database instance
   */
  static getInstance() {
    if (!DatabaseConnection.#instance) {
      if (process.env.NODE_ENV === 'test') {
        // In test mode, use fast in-memory SQLite database
        DatabaseConnection.#instance = new Database(':memory:');
      } else {
        const dataDir = path.join(__dirname, '../../data');
        if (!fs.existsSync(dataDir)) {
          fs.mkdirSync(dataDir, { recursive: true });
        }
        const dbPath = path.join(dataDir, 'clinic.db');
        DatabaseConnection.#instance = new Database(dbPath);
      }
      // Enable foreign key constraints
      DatabaseConnection.#instance.pragma('foreign_keys = ON');
    }
    return DatabaseConnection.#instance;
  }

  /**
   * Resets connection instance (primarily used for test teardowns)
   */
  static resetInstance() {
    if (DatabaseConnection.#instance) {
      try {
        DatabaseConnection.#instance.close();
      } catch (_e) {
        // Ignore if already closed
      }
      DatabaseConnection.#instance = null;
    }
  }
}

module.exports = DatabaseConnection;
