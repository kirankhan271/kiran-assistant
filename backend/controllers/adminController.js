// ============================================================
// Admin Controller - Dashboard, User Management, Analytics
// ============================================================
const UserModel = require('../models/userModel');
const ChatModel = require('../models/chatModel');

const adminController = {
  // GET /api/admin/dashboard
  getDashboard: async (req, res) => {
    try {
      const stats = await ChatModel.getDashboardStats();
      const dailyStats = await ChatModel.getDailyStats(30);
      const recentChats = await ChatModel.getRecentChats(10);

      res.json({
        success: true,
        data: {
          stats,
          dailyStats,
          recentChats
        }
      });
    } catch (error) {
      console.error('Dashboard error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch dashboard data.'
      });
    }
  },

  // GET /api/admin/users
  getUsers: async (req, res) => {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 20;
      const result = await UserModel.findAll(page, limit);

      res.json({
        success: true,
        data: result
      });
    } catch (error) {
      console.error('Get users error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch users.'
      });
    }
  },

  // GET /api/admin/chats
  getChats: async (req, res) => {
    try {
      const limit = parseInt(req.query.limit) || 50;
      const chats = await ChatModel.getRecentChats(limit);

      res.json({
        success: true,
        data: { chats }
      });
    } catch (error) {
      console.error('Get chats error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch chats.'
      });
    }
  },

  // DELETE /api/admin/user/:id
  deleteUser: async (req, res) => {
    try {
      const userId = req.params.id;
      
      // Prevent admin from deleting themselves
      if (userId === req.user.id) {
        return res.status(400).json({
          success: false,
          message: 'Cannot delete your own account.'
        });
      }

      await UserModel.delete(userId);

      res.json({
        success: true,
        message: 'User deleted successfully.'
      });
    } catch (error) {
      console.error('Delete user error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete user.'
      });
    }
  },

  // GET /api/admin/stats
  getStats: async (req, res) => {
    try {
      const days = parseInt(req.query.days) || 30;
      const dailyStats = await ChatModel.getDailyStats(days);

      res.json({
        success: true,
        data: { dailyStats }
      });
    } catch (error) {
      console.error('Get stats error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch stats.'
      });
    }
  }
};

module.exports = adminController;
