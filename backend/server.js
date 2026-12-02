/**
 * server.js - Express application entry point.
 * Loads environment variables, connects to MongoDB Atlas, mounts all API routes,
 * and starts the HTTP server on the configured PORT (default 5000).
 */
require('dotenv').config(); // Must be first — loads .env before any other require

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

// ---- Route files ----
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const adminRoutes = require('./routes/admin');
const doctorRoutes = require('./routes/doctor');
const patientRoutes = require('./routes/patient');
const documentRoutes = require('./routes/documents');
const aiRoutes = require('./routes/ai');

// ---- Connect to MongoDB ----
connectDB();

const app = express();

// ---- Global middleware ----
// CORS: allow requests from the Vite dev server and any same-origin production setup
app.use(
  cors({
    origin: [
      'http://localhost:5173', // Vite default
      'http://localhost:3000', // CRA / other dev servers
      'http://127.0.0.1:5173',
    ],
    credentials: true,
  })
);

app.use(express.json({ limit: '10mb' }));           // Parse JSON bodies (summaries can be large)
app.use(express.urlencoded({ extended: true }));     // Parse URL-encoded bodies

// ---- Health check ----
app.get('/api/health', (_req, res) =>
  res.json({ status: 'ok', time: new Date().toISOString() })
);

// ---- Mount API routes ----
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/doctor', doctorRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/ai', aiRoutes);

// ---- 404 handler for unknown routes ----
app.use((_req, res) => res.status(404).json({ message: 'Route not found.' }));

// ---- Global error handler ----
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error('Unhandled error:', err);
  res.status(err.status || 500).json({ message: err.message || 'Internal server error.' });
});

// ---- Start server ----
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀  MedKiosk backend running on http://localhost:${PORT}`);
});
