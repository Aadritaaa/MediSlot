// src/server.js — Starts the Express server (separate from app.js so tests can import app without starting the server)
const app = require('./app');
const Database = require('./config/db');
const seedDatabase = require('../db/seed');

// Auto-initialize schema and seed data if database tables do not exist (e.g. Render ephemeral disk)
const db = Database.getInstance();
const tableExists = db
  .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='users'")
  .get();

if (!tableExists) {
  seedDatabase();
}

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`MediSlot server running on http://localhost:${PORT}`);
  console.log(`API docs will be at http://localhost:${PORT}/api-docs`);
});
