// ============================================================
// AI Controller - Image Generation, Trends, Mode Switch
// ============================================================
const { v4: uuidv4 } = require('uuid');
const https = require('https');
const ImageModel = require('../models/imageModel');
const ChatModel = require('../models/chatModel');
const aiService = require('../services/aiService');

// Helper: Make HTTPS POST request (returns Promise)
function httpsPost(url, body) {
  return new Promise((resolve, reject) => {
    const parsed = new URL(url);
    const postData = JSON.stringify(body);
    const options = {
      hostname: parsed.hostname,
      port: 443,
      path: parsed.pathname,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };
    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(data) });
        } catch (e) {
          reject(new Error('Failed to parse image API response'));
        }
      });
    });
    req.on('error', reject);
    req.setTimeout(60000, () => { req.destroy(); reject(new Error('Image generation timed out')); });
    req.write(postData);
    req.end();
  });
}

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
      const cleanPrompt = prompt.trim();

      console.log('🎨 Image generation request:', cleanPrompt);

      // === Try multiple FREE image providers ===
      let imageUrl = null;
      let provider = '';

      // Provider 1: api.airforce (free, no API key)
      // Try fastest/most reliable models first
      const imageModels = ['flux-2-dev', 'z-image', 'flux-2-klein-4b', 'flux-2-klein-9b'];
      for (const model of imageModels) {
        if (imageUrl) break;
        try {
          console.log(`🔄 Trying api.airforce model: ${model}...`);
          const result = await httpsPost('https://api.airforce/v1/images/generations', {
            prompt: cleanPrompt,
            model: model,
            size: '512x512'
          });

          if (result.status === 200 && result.data?.data?.length > 0 && result.data.data[0].url) {
            imageUrl = result.data.data[0].url;
            provider = `airforce/${model}`;
            console.log(`✅ Image generated via ${model}: ${imageUrl.substring(0, 80)}...`);
          } else if (result.status === 429) {
            console.log(`⚠️ Rate limited on ${model}, trying next...`);
            await new Promise(r => setTimeout(r, 2000)); // wait 2s before next attempt
          } else {
            console.log(`⚠️ ${model} returned status ${result.status}`);
          }
        } catch (err) {
          console.log(`⚠️ ${model} failed: ${err.message}`);
        }
      }

      // Provider 2: Pollinations new URL (backup - needs free tier key eventually)
      if (!imageUrl) {
        try {
          const encodedPrompt = encodeURIComponent(cleanPrompt);
          const pollinationsUrl = `https://gen.pollinations.ai/image/${encodedPrompt}?model=flux&width=512&height=512&seed=${Date.now()}`;
          console.log('🔄 Trying Pollinations (new URL)...');
          // Pollinations returns image directly at URL - use it as direct link
          imageUrl = pollinationsUrl;
          provider = 'pollinations-direct';
          console.log('⚠️ Using Pollinations direct URL (may need auth)');
        } catch (err) {
          console.log('⚠️ Pollinations fallback failed:', err.message);
        }
      }

      if (!imageUrl) {
        return res.status(503).json({
          success: false,
          message: 'All image providers are currently busy. Please try again in a minute.'
        });
      }

      // Save to generated_images collection
      let imageId = uuidv4();
      let createdAt = new Date().toISOString();
      try {
        const image = await ImageModel.create({
          userId,
          prompt: cleanPrompt,
          imageUrl,
          sessionId: currentSessionId
        });
        imageId = image.id;
        createdAt = image.created_at;
      } catch (dbErr) {
        console.log('DB skipped for image save:', dbErr.message);
      }

      // Also save as chat message so it appears in history
      try {
        await ChatModel.create({
          userId,
          sessionId: currentSessionId,
          message: `🎨 Generate image: ${cleanPrompt}`,
          response: `![Generated Image](${imageUrl})\n\n🎨 **Image Generated!**\n\nPrompt: "${cleanPrompt}"\nProvider: ${provider}`,
          command: '/generate_image',
          template: null,
          tokensUsed: 0
        });
      } catch (dbErr) {
        console.log('DB skipped for chat save:', dbErr.message);
      }

      res.json({
        success: true,
        data: {
          id: imageId,
          prompt: cleanPrompt,
          imageUrl,
          provider,
          sessionId: currentSessionId,
          created_at: createdAt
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

      let conversationHistory = [];
      try {
        conversationHistory = await ChatModel.getRecentContext(userId, currentSessionId, 4);
      } catch (dbErr) {}

      const aiResult = await aiService.chat(trendPrompt, conversationHistory, 'content');

      // Save to chat history
      let chatId = uuidv4();
      let createdAt = new Date().toISOString();
      try {
        const chat = await ChatModel.create({
          userId,
          sessionId: currentSessionId,
          message: niche ? `🔥 Detect viral trends in: ${niche}` : '🔥 Detect viral trends',
          response: aiResult.response,
          command: '/trends',
          template: null,
          tokensUsed: aiResult.tokensUsed
        });
        chatId = chat.id;
        createdAt = chat.created_at;
      } catch (dbErr) {}

      res.json({
        success: true,
        data: {
          id: chatId,
          sessionId: currentSessionId,
          response: aiResult.response,
          tokensUsed: aiResult.tokensUsed,
          created_at: createdAt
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
