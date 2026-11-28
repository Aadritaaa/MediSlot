// src/services/authService.js — Staff Authentication with Bcrypt
const bcrypt = require('bcrypt');

class AuthService {
  /**
   * @param {import('better-sqlite3').Database} db
   */
  constructor(db) {
    this.db = db;
  }

  async login(username, password) {
    if (!username || !password) {
      throw new Error('Username and password are required');
    }

    const stmt = this.db.prepare('SELECT * FROM users WHERE username = ?');
    const user = stmt.get(username.trim());

    if (!user) {
      throw new Error('Invalid credentials');
    }

    const matches = await bcrypt.compare(password, user.password_hash);
    if (!matches) {
      throw new Error('Invalid credentials');
    }

    const { password_hash: _hash, ...safeUser } = user;
    return safeUser;
  }
}

module.exports = AuthService;
