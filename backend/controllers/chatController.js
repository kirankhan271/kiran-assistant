// ============================================================
// Chat Controller - AI Chat, History, Favorites
// ============================================================
const { v4: uuidv4 } = require('uuid');
const ChatModel = require('../models/chatModel');
const TemplateModel = require('../models/templateModel');
const aiService = require('../services/aiService');
const { detectCommand } = require('../utils/systemPrompt');

const chatController = {
  // POST /api/chat/send
  sendMessage: async (req, res) => {
    try {
      const { message, sessionId, mode } = req.body;
      const userId = req.user.id;
      const currentSessionId = sessionId || uuidv4();

      // Detect commands
      const command = detectCommand(message);

      // Get conversation history for memory/context
      let conversationHistory = [];
      try {
        conversationHistory = await ChatModel.getRecentContext(
          userId,
          currentSessionId,
          8 // Last 8 messages for context
        );
      } catch (dbErr) {
        console.log('DB skipped for history:', dbErr.message);
      }

      // Get AI response (mode-aware: 'normal' or 'content')
      const aiResult = await aiService.chat(message, conversationHistory, mode || 'content');

      // Save to database
      let chatId = uuidv4();
      let createdAt = new Date().toISOString();
      try {
        const chat = await ChatModel.create({
          userId,
          sessionId: currentSessionId,
          message,
          response: aiResult.response,
          command,
          template: null,
          tokensUsed: aiResult.tokensUsed
        });
        chatId = chat.id;
        createdAt = chat.created_at;
      } catch (dbErr) {
        console.log('DB skipped for save:', dbErr.message);
      }

      res.json({
        success: true,
        data: {
          id: chatId,
          sessionId: currentSessionId,
          message: message,
          response: aiResult.response,
          command,
          tokensUsed: aiResult.tokensUsed,
          created_at: createdAt
        }
      });
    } catch (error) {
      console.error('Chat error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to get AI response. Please try again.'
      });
    }
  },

  // POST /api/chat/template
  useTemplate: async (req, res) => {
    try {
      const { templateSlug, context, sessionId, mode } = req.body;
      const userId = req.user.id;
      const currentSessionId = sessionId || uuidv4();

      // Get template
      const template = await TemplateModel.findBySlug(templateSlug);
      if (!template) {
        return res.status(404).json({
          success: false,
          message: 'Template not found.'
        });
      }

      // Get conversation history
      let conversationHistory = [];
      try {
        conversationHistory = await ChatModel.getRecentContext(
          userId,
          currentSessionId,
          4
        );
      } catch (dbErr) {
        console.log('DB skipped for history:', dbErr.message);
      }

      // Generate content from template
      const aiResult = await aiService.generateFromTemplate(
        template.prompt_template,
        context || '',
        conversationHistory,
        mode || 'content'
      );

      // Increment template usage
      try {
        await TemplateModel.incrementUsage(templateSlug);
      } catch (dbErr) {}

      // Save to database
      const userMessage = context
        ? `[Template: ${template.name}] ${context}`
        : `[Template: ${template.name}] Generate a ${template.name} concept`;

      let chatId = uuidv4();
      let createdAt = new Date().toISOString();
      try {
        const chat = await ChatModel.create({
          userId,
          sessionId: currentSessionId,
          message: userMessage,
          response: aiResult.response,
          command: null,
          template: templateSlug,
          tokensUsed: aiResult.tokensUsed
        });
        chatId = chat.id;
        createdAt = chat.created_at;
      } catch (dbErr) {
        console.log('DB skipped for save:', dbErr.message);
      }

      res.json({
        success: true,
        data: {
          id: chatId,
          sessionId: currentSessionId,
          message: userMessage,
          response: aiResult.response,
          template: template.name,
          tokensUsed: aiResult.tokensUsed,
          created_at: createdAt
        }
      });
    } catch (error) {
      console.error('Template chat error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to generate content. Please try again.'
      });
    }
  },

  // GET /api/chat/history
  getHistory: async (req, res) => {
    try {
      const userId = req.user.id;
      const limit = parseInt(req.query.limit) || 50;
      const offset = parseInt(req.query.offset) || 0;

      const history = await ChatModel.getHistory(userId, limit, offset);

      res.json({
        success: true,
        data: { history }
      });
    } catch (error) {
      console.error('Get history error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch chat history.'
      });
    }
  },

  // GET /api/chat/sessions
  getSessions: async (req, res) => {
    try {
      const sessions = await ChatModel.getSessions(req.user.id);

      res.json({
        success: true,
        data: { sessions }
      });
    } catch (error) {
      console.error('Get sessions error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch sessions.'
      });
    }
  },

  // GET /api/chat/session/:sessionId
  getSession: async (req, res) => {
    try {
      const messages = await ChatModel.getBySession(req.user.id, req.params.sessionId);

      res.json({
        success: true,
        data: { messages }
      });
    } catch (error) {
      console.error('Get session error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch session.'
      });
    }
  },

  // DELETE /api/chat/session/:sessionId
  deleteSession: async (req, res) => {
    try {
      await ChatModel.deleteSession(req.user.id, req.params.sessionId);

      res.json({
        success: true,
        message: 'Session deleted successfully.'
      });
    } catch (error) {
      console.error('Delete session error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete session.'
      });
    }
  },

  // GET /api/chat/templates
  getTemplates: async (req, res) => {
    try {
      const templates = await TemplateModel.findAll();

      res.json({
        success: true,
        data: { templates }
      });
    } catch (error) {
      console.error('Get templates error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch templates.'
      });
    }
  },

  // POST /api/chat/favorite
  addFavorite: async (req, res) => {
    try {
      const { chatId, title } = req.body;
      const favorite = await ChatModel.addFavorite(req.user.id, chatId, title);

      res.status(201).json({
        success: true,
        message: 'Saved to favorites!',
        data: { favorite }
      });
    } catch (error) {
      console.error('Add favorite error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to save favorite.'
      });
    }
  },

  // GET /api/chat/favorites
  getFavorites: async (req, res) => {
    try {
      const favorites = await ChatModel.getFavorites(req.user.id);

      res.json({
        success: true,
        data: { favorites }
      });
    } catch (error) {
      console.error('Get favorites error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch favorites.'
      });
    }
  },

  // DELETE /api/chat/favorite/:id
  removeFavorite: async (req, res) => {
    try {
      await ChatModel.removeFavorite(req.user.id, req.params.id);

      res.json({
        success: true,
        message: 'Removed from favorites.'
      });
    } catch (error) {
      console.error('Remove favorite error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to remove favorite.'
      });
    }
  }
};

module.exports = chatController;
