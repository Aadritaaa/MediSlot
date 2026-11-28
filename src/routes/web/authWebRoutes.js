// src/routes/web/authWebRoutes.js — Staff login/logout routes
const express = require('express');
const router = express.Router();
const Database = require('../../config/db');
const AuthService = require('../../services/authService');

router.get('/login', (_req, res) => {
  res.render('auth/login');
});

router.post('/login', async (req, res) => {
  try {
    const db = Database.getInstance();
    const service = new AuthService(db);
    const user = await service.login(req.body.username, req.body.password);
    req.session.user = user;
    req.flash('success', `Welcome back, ${user.full_name}!`);
    res.redirect('/patients');
  } catch (err) {
    req.flash('error', err.message);
    res.redirect('/login');
  }
});

router.get('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/login');
  });
});

module.exports = router;
