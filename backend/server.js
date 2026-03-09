// ============================================================
// Express Server - Main Entry Point
// ============================================================
require('dotenv').config(); // Load .env FIRST before anything else

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');

const { connectDB } = require('./config/db');
const { apiLimiter } = require('./middleware/rateLimiter');

// Import routes
const authRoutes = require('./routes/authRoutes');
const chatRoutes = require('./routes/chatRoutes');
const adminRoutes = require('./routes/adminRoutes');
const aiRoutes = require('./routes/aiRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// ============================================================
// Middleware
// ============================================================

// Trust proxy (REQUIRED for Railway/Render/Heroku behind reverse proxy)
app.set('trust proxy', 1);

// Security headers
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false
}));

// CORS
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Parse JSON bodies
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Connect to DB on every request (Vercel serverless cold starts need this)
app.use(async (req, res, next) => {
  try {
    await connectDB();
  } catch (err) {
    console.error('DB middleware error:', err.message);
  }
  next();
});

// Rate limiting for API
app.use('/api/', apiLimiter);

// Serve static files (Frontend)
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// ============================================================
// API Routes
// ============================================================

// Favicon handler (prevent 404)
app.get('/favicon.ico', (req, res) => res.status(204).end());

app.use('/api/auth', authRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/ai', aiRoutes);

// ============================================================
// Health Check
// ============================================================
app.get('/api/health', (req, res) => {
  const { mongoose } = require('./config/db');
  res.json({
    success: true,
    message: "Sajid's Assistant API is running",
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    db: {
      state: mongoose.connection.readyState,
      stateText: ['disconnected','connected','connecting','disconnecting'][mongoose.connection.readyState] || 'unknown',
      host: mongoose.connection.host || 'none',
      name: mongoose.connection.name || 'none'
    },
    env: {
      MONGO_URI: process.env.MONGO_URI ? 'SET (' + process.env.MONGO_URI.substring(0, 30) + '...)' : 'NOT SET',
      NODE_ENV: process.env.NODE_ENV || 'not set'
    }
  });
});

// ============================================================
// Frontend Routes (SPA-like serving)
// ============================================================
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'pages', 'index.html'));
});

app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'pages', 'login.html'));
});

app.get('/register', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'pages', 'register.html'));
});

app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'pages', 'admin.html'));
});

// ============================================================
// 404 Handler
// ============================================================
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// ============================================================
// Global Error Handler
// ============================================================
app.use((err, req, res, next) => {
  console.error('Server Error:', err);
  res.status(500).json({
    success: false,
    message: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
  });
});

// ============================================================
// Start Server
// ============================================================
async function startServer() {
  // Log environment for debugging
  console.log('🔍 ENV Check: MONGO_URI =', process.env.MONGO_URI ? 'SET (' + process.env.MONGO_URI.substring(0, 25) + '...)' : '❌ NOT SET');
  console.log('🔍 ENV Check: AI_API_KEY =', process.env.AI_API_KEY ? 'SET' : '❌ NOT SET');
  console.log('🔍 ENV Check: JWT_SECRET =', process.env.JWT_SECRET ? 'SET' : '❌ NOT SET');

  // Connect to MongoDB
  const dbConnected = await connectDB();

  if (!dbConnected) {
    console.error('❌ Cannot connect to MongoDB!');
    if (process.env.NODE_ENV === 'production') {
      console.error('🛑 Exiting — database is required in production.');
      process.exit(1);
    }
    console.warn('⚠️  Starting server without database connection (dev mode).');
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log('');
    console.log('═══════════════════════════════════════════════');
    console.log("  🤖 Sajid's Assistant");
    console.log('═══════════════════════════════════════════════');
    console.log(`  🚀 Server:    http://0.0.0.0:${PORT}`);
    console.log(`  📡 API:       /api`);
    console.log(`  🌍 Mode:      ${process.env.NODE_ENV || 'development'}`);
    console.log(`  🤖 AI Model:  ${process.env.AI_MODEL || 'llama-3.3-70b-versatile'}`);
    console.log(`  🗄️  DB:        ${dbConnected ? '✅ Connected' : '❌ Not connected'}`);
    console.log('═══════════════════════════════════════════════');
    console.log('');
  });
}

// Export for testing
module.exports = app;

// Start if run directly
if (require.main === module) {
  startServer();
}
