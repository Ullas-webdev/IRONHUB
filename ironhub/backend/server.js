require('dotenv').config();
const express   = require('express');
const cors      = require('cors');
const helmet    = require('helmet');
const morgan    = require('morgan');
const path      = require('path');
const { apiLimiter, authLimiter } = require('./src/middleware/rateLimiter');

const authRoutes          = require('./src/routes/auth');
const memberRoutes        = require('./src/routes/members');
const trainerRoutes       = require('./src/routes/trainers');
const workoutRoutes       = require('./src/routes/workouts');
const attendanceRoutes    = require('./src/routes/attendance');
const paymentRoutes       = require('./src/routes/payments');
const statsRoutes         = require('./src/routes/stats');
const plansRoutes         = require('./src/routes/plans');
const uploadRoutes        = require('./src/routes/upload');
const notificationRoutes  = require('./src/routes/notifications');
const connectDB           = require('./src/config/db');

// Connect to MongoDB
connectDB();

const app = express();

// ── Middleware ────────────────────────────────────────────────
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(morgan('dev'));
app.use(express.json());
app.use('/api', apiLimiter);

// ── Static uploads ────────────────────────────────────────────
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ── Routes ────────────────────────────────────────────────────
app.use('/api/auth',          authLimiter, authRoutes);
app.use('/api/members',       memberRoutes);
app.use('/api/trainers',      trainerRoutes);
app.use('/api/workouts',      workoutRoutes);
app.use('/api/attendance',    attendanceRoutes);
app.use('/api/payments',      paymentRoutes);
app.use('/api/stats',         statsRoutes);
app.use('/api/plans',         plansRoutes);
app.use('/api/upload',        uploadRoutes);
app.use('/api/notifications', notificationRoutes);

// ── Health Check ─────────────────────────────────────────────
app.get('/api/health', (_req, res) => res.json({ status: 'ok', time: new Date(), env: process.env.NODE_ENV }));

// ── Global Error Handler ──────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🏋️  IronHub API running on port ${PORT} [${process.env.NODE_ENV || 'development'}]`));
