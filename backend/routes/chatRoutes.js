// ============================================================
// Chat Routes
// ============================================================
const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const { authenticate } = require('../middleware/auth');
const { chatRules } = require('../middleware/validator');
const { chatLimiter } = require('../middleware/rateLimiter');

// All chat routes require authentication
router.use(authenticate);

// Chat
router.post('/send', chatLimiter, chatRules, chatController.sendMessage);
router.post('/template', chatLimiter, chatController.useTemplate);

// History & Sessions
router.get('/history', chatController.getHistory);
router.get('/sessions', chatController.getSessions);
router.get('/session/:sessionId', chatController.getSession);
router.delete('/session/:sessionId', chatController.deleteSession);

// Templates
router.get('/templates', chatController.getTemplates);

// Favorites
router.post('/favorite', chatController.addFavorite);
router.get('/favorites', chatController.getFavorites);
router.delete('/favorite/:id', chatController.removeFavorite);

module.exports = router;
