// ============================================================
// Express Server - Main Entry Point
// ============================================================
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
require('dotenv').config();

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

// Ensure DB connection on every request (for Vercel serverless)
app.use(async (req, res, next) => {
  await connectDB();
  next();
});

// Rate limiting for API
app.use('/api/', apiLimiter);

// Serve static files (Frontend)
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// ============================================================
// API Routes
// ============================================================
app.use('/api/auth', authRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/ai', aiRoutes);

// ============================================================
// Health Check
// ============================================================
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: "Sajid's Assistant API is running",
    timestamp: new Date().toISOString(),
    version: '1.0.0'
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
  // Connect to MongoDB
  const dbConnected = await connectDB();

  if (!dbConnected) {
    console.warn('⚠️  Starting server without database connection.');
    console.warn('   Make sure MongoDB is running and run: npm run db:setup');
  }

  app.listen(PORT, () => {
    console.log('');
    console.log('═══════════════════════════════════════════════');
    console.log("  🤖 Sajid's Assistant");
    console.log('═══════════════════════════════════════════════');
    console.log(`  🚀 Server:    http://localhost:${PORT}`);
    console.log(`  📡 API:       http://localhost:${PORT}/api`);
    console.log(`  🔧 Admin:     http://localhost:${PORT}/admin`);
    console.log(`  🌍 Mode:      ${process.env.NODE_ENV || 'development'}`);
    console.log(`  🤖 AI Model:  ${process.env.AI_MODEL || 'llama-3.3-70b-versatile'}`);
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
