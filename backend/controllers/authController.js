// ============================================================
// Auth Controller - Registration, Login, Logout, Profile
// ============================================================
const UserModel = require('../models/userModel');
const { generateToken } = require('../middleware/auth');

const authController = {
  // POST /api/auth/register
  register: async (req, res) => {
    try {
      const { name, email, password } = req.body;

      // Check if user already exists
      const existingUser = await UserModel.findByEmail(email);
      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: 'An account with this email already exists.'
        });
      }

      // Create new user
      const user = await UserModel.create({ name, email, password });

      // Generate JWT token
      const token = generateToken(user);

      // Update last login
      await UserModel.updateLastLogin(user.id);

      res.status(201).json({
        success: true,
        message: "Registration successful! Welcome to Sajid's Assistant.",
        data: {
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
          },
          token
        }
      });
    } catch (error) {
      console.error('Registration error:', error);
      res.status(500).json({
        success: false,
        message: 'Registration failed. Please try again.',
        debug: { error: error.message, stack: error.stack?.split('\n').slice(0, 5) }
      });
    }
  },

  // POST /api/auth/login
  login: async (req, res) => {
    try {
      const { email, password } = req.body;

      // Find user by email
      const user = await UserModel.findByEmail(email);
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password.'
        });
      }

      // Check if account is active
      if (!user.is_active) {
        return res.status(403).json({
          success: false,
          message: 'Your account has been deactivated. Contact support.'
        });
      }

      // Verify password
      const isMatch = await UserModel.comparePassword(password, user.password);
      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password.'
        });
      }

      // Generate JWT token
      const token = generateToken(user);

      // Update last login
      await UserModel.updateLastLogin(user.id);

      res.json({
        success: true,
        message: 'Login successful!',
        data: {
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            avatar: user.avatar
          },
          token
        }
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({
        success: false,
        message: 'Login failed. Please try again.'
      });
    }
  },

  // GET /api/auth/me
  getProfile: async (req, res) => {
    try {
      const user = await UserModel.findById(req.user.id);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found.'
        });
      }

      res.json({
        success: true,
        data: { user }
      });
    } catch (error) {
      console.error('Get profile error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch profile.'
      });
    }
  },

  // PUT /api/auth/profile
  updateProfile: async (req, res) => {
    try {
      const { name, avatar } = req.body;
      const user = await UserModel.updateProfile(req.user.id, { name, avatar });

      res.json({
        success: true,
        message: 'Profile updated successfully.',
        data: { user }
      });
    } catch (error) {
      console.error('Update profile error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update profile.'
      });
    }
  },

  // PUT /api/auth/password
  changePassword: async (req, res) => {
    try {
      const { currentPassword, newPassword } = req.body;

      const user = await UserModel.findByEmail(req.user.email);
      const isMatch = await UserModel.comparePassword(currentPassword, user.password);

      if (!isMatch) {
        return res.status(400).json({
          success: false,
          message: 'Current password is incorrect.'
        });
      }

      await UserModel.changePassword(req.user.id, newPassword);

      res.json({
        success: true,
        message: 'Password changed successfully.'
      });
    } catch (error) {
      console.error('Change password error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to change password.'
      });
    }
  }
};

module.exports = authController;
