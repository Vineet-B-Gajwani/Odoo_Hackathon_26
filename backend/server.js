require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');

const routes = require('./routes');
const errorHandler = require('./middleware/errorHandler');
const initCronJobs = require('./services/cronService');

const app = express();

// ─────────────────────────── Security ───────────────────────────
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

// ─────────────────────────── CORS ───────────────────────────
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// ─────────────────────────── Body Parsing ───────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ─────────────────────────── Logging ───────────────────────────
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// ─────────────────────────── Static Files ───────────────────────────
// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ─────────────────────────── Routes ───────────────────────────
app.use('/api', routes);

// ─────────────────────────── 404 Handler ───────────────────────────
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
});

// ─────────────────────────── Error Handler ───────────────────────────
app.use(errorHandler);

// ─────────────────────────── Start Server ───────────────────────────
const PORT = process.env.PORT || 5000;

// Initialize Cron Jobs
initCronJobs();

app.listen(PORT, () => {
  console.log(`\n🚀 AssetFlow API Server running on port ${PORT}`);
  console.log(`   Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`   Health check: http://localhost:${PORT}/api/health\n`);
});

module.exports = app;
