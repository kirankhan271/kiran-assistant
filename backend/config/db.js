// ============================================================
// Database Configuration - MongoDB Connection (Mongoose)
// ============================================================
const mongoose = require('mongoose');

async function connectDB() {
  try {
    // Skip if already connected
    if (mongoose.connection.readyState === 1) {
      console.log('✅ MongoDB already connected');
      return true;
    }

    // Read URI at connect time (NOT module load time)
    // This ensures Railway/Render env vars are available
    const MONGO_URI = process.env.MONGO_URI;

    if (!MONGO_URI) {
      console.error('❌ MONGO_URI is not set in environment variables!');
      console.error('   Available env vars:', Object.keys(process.env).filter(k => k.startsWith('MONGO') || k.startsWith('NODE') || k.startsWith('PORT')).join(', '));
      return false;
    }

    console.log('🔗 Connecting to MongoDB...', MONGO_URI.substring(0, 30) + '...');

    await mongoose.connect(MONGO_URI, {
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
      retryWrites: true,
      w: 'majority',
    });

    console.log('✅ MongoDB connected successfully');
    return true;
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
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
