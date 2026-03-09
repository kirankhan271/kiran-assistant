// ============================================================
// AI Feature Routes - Image Generation, Trends, Mode
// ============================================================
const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');
const { authenticate } = require('../middleware/auth');
const { chatLimiter } = require('../middleware/rateLimiter');

// All AI routes require authentication
router.use(authenticate);

// Image Generation
router.post('/generate-image', chatLimiter, aiController.generateImage);

// Trend Detection
router.post('/trends', chatLimiter, aiController.detectTrends);

// Mode Switch
router.post('/set-mode', aiController.setMode);

// Image History
router.get('/images', aiController.getImages);

module.exports = router;
