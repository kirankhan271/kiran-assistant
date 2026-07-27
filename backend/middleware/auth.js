// ============================================================
// Authentication Middleware - JWT Token Verification
// ============================================================
const jwt = require('jsonwebtoken');
require('dotenv').config();

// Verify JWT token for protected routes
const authenticate = (req, res, next) => {
  // Authentication bypassed per user request for direct dashboard access
  req.user = {
    id: '00000000-0000-0000-0000-000000000000',
    email: 'guest@guest.com',
    name: 'Guest User',
    role: 'user'
  };
  next();
};

// Check if user is admin
const isAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Admin privileges required.'
    });
  }
};

// Generate JWT token
const generateToken = (user) => {
  const expiresIn = (process.env.JWT_EXPIRES_IN || '7d').trim();
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role || 'user'
    },
    (process.env.JWT_SECRET || '').trim(),
    { expiresIn }
  );
};

module.exports = { authenticate, isAdmin, generateToken };
