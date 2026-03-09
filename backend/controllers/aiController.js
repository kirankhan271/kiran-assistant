// ============================================================
// AI Controller - Image Generation, Trends, Mode Switch
// ============================================================
const { v4: uuidv4 } = require('uuid');
const ImageModel = require('../models/imageModel');
const ChatModel = require('../models/chatModel');
const aiService = require('../services/aiService');

const aiController = {
  // POST /api/ai/generate-image
  generateImage: async (req, res) => {
    try {
      const { prompt, sessionId } = req.body;
      const userId = req.user.id;

      if (!prompt || !prompt.trim()) {
        return res.status(400).json({ success: false, message: 'Image prompt is required.' });
      }

      const currentSessionId = sessionId || uuidv4();

      // Generate image URL using Pollinations.ai (free, no API key needed)
      const encodedPrompt = encodeURIComponent(prompt.trim());
      const imageUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=768&height=768&nologo=true&seed=${Date.now()}`;

      // Save to generated_images collection
      const image = await ImageModel.create({
        userId,
        prompt: prompt.trim(),
        imageUrl,
        sessionId: currentSessionId
      });

      // Also save as chat message so it appears in history
      await ChatModel.create({
        userId,
        sessionId: currentSessionId,
        message: `🎨 Generate image: ${prompt.trim()}`,
        response: `![Generated Image](${imageUrl})\n\n🎨 **Image Generated!**\n\nPrompt: "${prompt.trim()}"`,
        command: '/generate_image',
        template: null,
        tokensUsed: 0
      });

      res.json({
        success: true,
        data: {
          id: image.id,
          prompt: prompt.trim(),
          imageUrl,
          sessionId: currentSessionId,
          created_at: image.created_at
        }
      });
    } catch (error) {
      console.error('Image generation error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to generate image.'
      });
    }
  },

  // POST /api/ai/trends
  detectTrends: async (req, res) => {
    try {
      const { sessionId, niche } = req.body;
      const userId = req.user.id;
      const currentSessionId = sessionId || uuidv4();

      const trendPrompt = niche
        ? `Analyze current social media trends in the "${niche}" niche and suggest 5 viral content ideas. For each idea include:\n\n🎬 **IDEA TITLE**\n📝 **Concept**: Brief description\n📱 **Best Platform**: Instagram/TikTok/YouTube\n📈 **Engagement Potential**: High/Very High\n🎵 **Trending Audio**: Suggestion\n✂️ **Execution Tips**: Quick how-to\n📝 **Caption**: Ready-to-use caption\n#️⃣ **Hashtags**: 10 relevant hashtags\n\nMake them actionable and specific to current trends.`
        : `Analyze current social media trends across ALL platforms and suggest 5 viral content ideas that creators can use RIGHT NOW. For each idea include:\n\n🎬 **IDEA TITLE**\n📝 **Concept**: Brief description\n📱 **Best Platform**: Instagram/TikTok/YouTube\n🎥 **Content Format**: Reel/Short/Post\n📈 **Viral Potential**: Rating\n🎵 **Trending Audio**: Suggestion\n✂️ **Execution Tips**: Quick how-to\n📝 **Caption**: Ready-to-use caption\n#️⃣ **Hashtags**: 10 relevant hashtags\n\nFocus on what is trending THIS WEEK. Be specific and actionable.`;

      const conversationHistory = await ChatModel.getRecentContext(userId, currentSessionId, 4);
      const aiResult = await aiService.chat(trendPrompt, conversationHistory, 'content');

      // Save to chat history
      const chat = await ChatModel.create({
        userId,
        sessionId: currentSessionId,
        message: niche ? `🔥 Detect viral trends in: ${niche}` : '🔥 Detect viral trends',
        response: aiResult.response,
        command: '/trends',
        template: null,
        tokensUsed: aiResult.tokensUsed
      });

      res.json({
        success: true,
        data: {
          id: chat.id,
          sessionId: currentSessionId,
          response: aiResult.response,
          tokensUsed: aiResult.tokensUsed,
          created_at: chat.created_at
        }
      });
    } catch (error) {
      console.error('Trend detection error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to detect trends.'
      });
    }
  },

  // POST /api/ai/set-mode
  setMode: async (req, res) => {
    try {
      const { mode } = req.body;
      if (!['normal', 'content'].includes(mode)) {
        return res.status(400).json({ success: false, message: 'Invalid mode. Use "normal" or "content".' });
      }
      res.json({
        success: true,
        message: `Mode switched to ${mode === 'normal' ? 'Normal Assistant' : 'Content Creator'}.`,
        data: { mode }
      });
    } catch (error) {
      res.status(500).json({ success: false, message: 'Failed to set mode.' });
    }
  },

  // GET /api/ai/images
  getImages: async (req, res) => {
    try {
      const images = await ImageModel.getByUser(req.user.id);
      res.json({ success: true, data: { images } });
    } catch (error) {
      res.status(500).json({ success: false, message: 'Failed to fetch images.' });
    }
  }
};

module.exports = aiController;
