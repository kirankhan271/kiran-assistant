// ============================================================
// Database Configuration - MongoDB Connection (Mongoose)
// ============================================================
const mongoose = require('mongoose');
require('dotenv').config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ai_content_creator';

async function connectDB() {
  try {
    // Skip if already connected (serverless warm start)
    if (mongoose.connection.readyState === 1) {
      return true;
    }
    await mongoose.connect(MONGO_URI, {
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });
    console.log('✅ MongoDB connected successfully');
    return true;
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    console.error('   URI prefix:', MONGO_URI ? MONGO_URI.substring(0, 30) + '...' : 'UNDEFINED');
    return false;
  }
}

// Handle connection events
mongoose.connection.on('disconnected', () => {
  console.warn('⚠️  MongoDB disconnected');
});

mongoose.connection.on('error', (err) => {
  console.error('❌ MongoDB error:', err.message);
});

module.exports = { connectDB, mongoose };
