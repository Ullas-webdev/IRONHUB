/**
 * server-test.js
 * Same as server.js but exports the app without calling .listen()
 * Used by the Jest test suite.
 */
require('dotenv').config({ path: '.env.example' });
const express  = require('express');
const cors     = require('cors');
const helmet   = require('helmet');

const authRoutes       = require('./src/routes/auth');
const memberRoutes     = require('./src/routes/members');
const trainerRoutes    = require('./src/routes/trainers');
const workoutRoutes    = require('./src/routes/workouts');
const attendanceRoutes = require('./src/routes/attendance');
const paymentRoutes    = require('./src/routes/payments');
const statsRoutes      = require('./src/routes/stats');
const plansRoutes      = require('./src/routes/plans');
const notificationRoutes = require('./src/routes/notifications');

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

app.use('/api/auth',          authRoutes);
app.use('/api/members',       memberRoutes);
app.use('/api/trainers',      trainerRoutes);
app.use('/api/workouts',      workoutRoutes);
app.use('/api/attendance',    attendanceRoutes);
app.use('/api/payments',      paymentRoutes);
app.use('/api/stats',         statsRoutes);
app.use('/api/plans',         plansRoutes);
app.use('/api/notifications', notificationRoutes);

app.get('/api/health', (_req, res) => res.json({ status: 'ok', time: new Date() }));

app.use((err, _req, res, _next) => {
  res.status(err.status || 500).json({ success: false, message: err.message || 'Server Error' });
});

module.exports = app;
