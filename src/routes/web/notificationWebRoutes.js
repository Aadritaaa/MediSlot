// src/routes/web/notificationWebRoutes.js — Shows notifications sent by the Observer subscriber
const express = require('express');
const router = express.Router();
const Database = require('../../config/db');

// GET /notifications — latest notifications log
router.get('/', (_req, res) => {
  const notifications = Database.getInstance()
    .prepare('SELECT * FROM notifications ORDER BY id DESC LIMIT 50')
    .all();
  res.render('notifications/index', { notifications });
});

module.exports = router;
