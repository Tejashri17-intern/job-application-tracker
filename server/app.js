const express = require('express');
const cors = require('cors');
const authRoutes = require('./src/routes/authRoutes');
const jobRoutes = require('./src/routes/jobRoutes');
const errorHandler = require('./src/middleware/errorHandler');

const app = express();

// Allow the React frontend (different port) to call this API
app.use(cors());

// Body parser middleware
app.use(express.json());

// Health check route
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', uptime: process.uptime() });
});

// Auth routes: /api/auth
app.use('/api/auth', authRoutes);

// Job routes: /api/jobs (protected by auth middleware)
app.use('/api/jobs', jobRoutes);

// Central error-handling middleware (must be last)
app.use(errorHandler);

module.exports = app;