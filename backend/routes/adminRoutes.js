// ============================================================
// Admin Routes
// ============================================================
const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authenticate, isAdmin } = require('../middleware/auth');

// All admin routes require authentication + admin role
router.use(authenticate);
router.use(isAdmin);

// Dashboard
router.get('/dashboard', adminController.getDashboard);

// Users
router.get('/users', adminController.getUsers);
router.delete('/user/:id', adminController.deleteUser);

// Chats
router.get('/chats', adminController.getChats);

// Stats
router.get('/stats', adminController.getStats);

module.exports = router;
