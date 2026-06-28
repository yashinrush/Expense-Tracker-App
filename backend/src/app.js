const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
require('dotenv').config();

const db = require('./config/db');
const { verifyToken } = require('./middleware/auth');
const apiRouter = require('./routes/api');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS
app.use(cors());

// Log HTTP requests
app.use(morgan('dev'));

// Parse incoming JSON requests
app.use(express.json());

// Basic health check route
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Expense Tracker API is running' });
});

// Secure all /api endpoints with verifyToken middleware
app.use('/api', verifyToken, apiRouter);

// Centralized error handling middleware
app.use((err, req, res, next) => {
  console.error('🔥 Server Error Handler:', err.stack);
  res.status(500).json({
    error: 'Internal Server Error',
    message: err.message
  });
});

// Start the server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Expense Tracker Backend Server listening at http://localhost:${PORT}`);
});

module.exports = app;
