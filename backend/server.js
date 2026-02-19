require('dotenv').config();

const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/authRoutes');

// Ensure critical environment variables are set before starting the server.
if (!process.env.JWT_SECRET) {
  // In a real deployment you would likely fail fast instead of starting
  // without a signing secret, as that would break authentication.
  // Exiting here makes the misconfiguration obvious during startup.
  // eslint-disable-next-line no-console
  console.error(
    'FATAL: JWT_SECRET is not set. Please configure it in the .env file.'
  );
  process.exit(1);
}

const app = express();

// Basic security / CORS setup for local development
app.use(
  cors({
    origin: '*', // In production, restrict this to your frontend origin.
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Parse JSON bodies
app.use(express.json());

// Mount authentication routes under /api/auth
app.use('/api/auth', authRoutes);

// Simple health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ success: true, message: 'OK' });
});

// 404 fallback for unknown routes
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Centralized error handler to avoid leaking internal errors
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res
    .status(err.statusCode || 500)
    .json({ success: false, message: err.message || 'Internal server error' });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

