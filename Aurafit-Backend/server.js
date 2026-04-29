// ============================================================
// AuraFit Backend — server.js (Entry Point)
// ============================================================

require('dotenv').config();
const express  = require('express');
const cors     = require('cors');
const helmet   = require('helmet');
const morgan   = require('morgan');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');

// Route imports
const authRoutes       = require('./routes/auth');
const userRoutes       = require('./routes/user');
const workoutRoutes    = require('./routes/workout');
const nutritionRoutes  = require('./routes/nutrition');
const productRoutes    = require('./routes/product');
const orderRoutes      = require('./routes/order');
const recoveryRoutes   = require('./routes/recovery');

const app = express();

// ---- Connect Database ----
connectDB();

// ---- Security Middleware ----
app.use(helmet());

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://127.0.0.1:5500',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// ---- Rate Limiting ----
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: { success: false, message: 'Too many requests. Please try again later.' },
});
app.use('/api/', limiter);

// ---- Body Parsers ----
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ---- Logger (dev only) ----
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// ---- Static Files ----
app.use('/uploads', express.static('uploads'));

// ---- Health Check ----
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: '⚡ AuraFit API is running',
    environment: process.env.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

// ---- API Routes ----
app.use('/api/auth',      authRoutes);
app.use('/api/user',      userRoutes);
app.use('/api/workouts',  workoutRoutes);
app.use('/api/nutrition', nutritionRoutes);
app.use('/api/products',  productRoutes);
app.use('/api/orders',    orderRoutes);
app.use('/api/recovery',  recoveryRoutes);

// ---- 404 Handler ----
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

// ---- Global Error Handler ----
app.use((err, req, res, next) => {
  console.error('❌ Error:', err.stack);

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(e => e.message);
    return res.status(400).json({ success: false, message: messages.join(', ') });
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return res.status(400).json({ success: false, message: `${field} already exists` });
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ success: false, message: 'Invalid token' });
  }

  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

// ---- Start Server ----
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n⚡ AuraFit API running on port ${PORT}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV}`);
  console.log(`📡 http://localhost:${PORT}/api/health\n`);
});

module.exports = app;
