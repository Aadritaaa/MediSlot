// src/app.js — Complete Express application setup with all modules and Swagger
const express = require('express');
const path = require('path');
const session = require('express-session');
const flash = require('connect-flash');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./docs/swagger');

const app = express();
app.set('trust proxy', 1);

// --- View engine setup ---
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// --- Middleware ---
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Session middleware
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'medislot-dev-secret',
    resave: false,
    saveUninitialized: false,
  })
);

// Flash messages
app.use(flash());

// Flash locals
app.use((req, res, next) => {
  res.locals.success = req.flash('success');
  res.locals.error = req.flash('error');
  res.locals.user = req.session.user || null;
  next();
});

// --- Health check route ---
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// --- Swagger / OpenAPI Interactive Documentation ---
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// --- Web Views Routes ---
const authWebRoutes = require('./routes/web/authWebRoutes');
const patientWebRoutes = require('./routes/web/patientWebRoutes');
const appointmentWebRoutes = require('./routes/web/appointmentWebRoutes');
const doctorWebRoutes = require('./routes/web/doctorWebRoutes');
const billingWebRoutes = require('./routes/web/billingWebRoutes');
const notificationWebRoutes = require('./routes/web/notificationWebRoutes');

app.use('/', authWebRoutes);
app.use('/patients', patientWebRoutes);
app.use('/appointments', appointmentWebRoutes);
app.use('/doctors', doctorWebRoutes);
app.use('/billing', billingWebRoutes);
app.use('/notifications', notificationWebRoutes);

// Root redirect
app.get('/', (_req, res) => {
  res.redirect('/patients');
});

// --- Observer: NotificationService listens to appointment booked/cancelled events ---
const appointmentEvents = require('./patterns/appointmentEvents');
const NotificationService = require('./services/notificationService');
const Database = require('./config/db');
// always use the current DB connection (tests reset the Singleton between runs)
const currentDb = { prepare: (sql) => Database.getInstance().prepare(sql) };
new NotificationService(currentDb, appointmentEvents).initSubscribers();

// --- API Routes ---
const patientApiRoutes = require('./routes/api/patientRoutes');
const doctorApiRoutes = require('./routes/api/doctorRoutes');
app.use('/api/patients', patientApiRoutes);
app.use('/api/doctors', doctorApiRoutes);

module.exports = app;
