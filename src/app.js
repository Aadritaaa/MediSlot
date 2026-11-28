// src/app.js — Express application setup (separated from server for testability)
const express = require('express');
const path = require('path');
const session = require('express-session');
const flash = require('connect-flash');

const app = express();

// --- View engine setup ---
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// --- Middleware ---
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Session middleware (secret should be in env var in production)
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'medislot-dev-secret',
    resave: false,
    saveUninitialized: false,
  })
);

// Flash messages (shown once after redirect, e.g. "Patient created!")
app.use(flash());

// Make flash messages available to all EJS templates
app.use((req, res, next) => {
  res.locals.success = req.flash('success');
  res.locals.error = req.flash('error');
  res.locals.user = req.session.user || null;
  next();
});

// --- Health check route (used by CI and monitoring) ---
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// --- Web Views Routes ---
const patientWebRoutes = require('./routes/web/patientWebRoutes');
app.use('/patients', patientWebRoutes);

// Root redirect to patients
app.get('/', (_req, res) => {
  res.redirect('/patients');
});

// --- API Routes ---
const patientApiRoutes = require('./routes/api/patientRoutes');
app.use('/api/patients', patientApiRoutes);

module.exports = app;
