// ============================================================
// AI Service - Groq API Integration (Free Tier)
// ============================================================
const https = require('https');
const { getSystemPrompt, getCommandPrompt } = require('../utils/systemPrompt');
require('dotenv').config();

class AIService {
  constructor() {
    this.apiKey = (process.env.AI_API_KEY || '').trim();
    this.apiUrl = (process.env.AI_API_URL || 'https://api.groq.com/openai/v1/chat/completions').trim();
    this.model = (process.env.AI_MODEL || 'llama-3.3-70b-versatile').trim();
  }

  // Build messages array with conversation history for context (memory)
  buildMessages(userMessage, conversationHistory = [], mode = 'content') {
    const messages = [
      { role: 'system', content: getSystemPrompt(mode) }
    ];

    // Add conversation history for context (memory)
    if (conversationHistory && conversationHistory.length > 0) {
      for (const chat of conversationHistory) {
        messages.push({ role: 'user', content: chat.message });
        messages.push({ role: 'assistant', content: chat.response });
      }
    }

    // Check for special commands
    const commandPrompt = getCommandPrompt(userMessage);
    if (commandPrompt) {
      messages.push({ role: 'user', content: commandPrompt });
    } else {
      messages.push({ role: 'user', content: userMessage });
    }

    return messages;
  }

  // Send request to Groq API
  async chat(userMessage, conversationHistory = [], mode = 'content') {
    const messages = this.buildMessages(userMessage, conversationHistory, mode);

    const requestBody = JSON.stringify({
      model: this.model,
      messages: messages,
      temperature: 0.8,
      max_tokens: 2048,
      top_p: 0.9,
      frequency_penalty: 0.3,
      presence_penalty: 0.3
    });

    return new Promise((resolve, reject) => {
      const url = new URL(this.apiUrl);

      const options = {
        hostname: url.hostname,
        port: 443,
        path: url.pathname,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Length': Buffer.byteLength(requestBody)
        }
      };

      const req = https.request(options, (res) => {
        let data = '';

        res.on('data', (chunk) => {
          data += chunk;
        });

        res.on('end', () => {
          try {
            const parsed = JSON.parse(data);

            if (res.statusCode !== 200) {
              console.error('AI API Error:', parsed);
              reject(new Error(parsed.error?.message || `API returned status ${res.statusCode}`));
              return;
            }

            if (parsed.choices && parsed.choices.length > 0) {
              resolve({
                response: parsed.choices[0].message.content,
                tokensUsed: parsed.usage?.total_tokens || 0,
                model: parsed.model
              });
            } else {
              reject(new Error('No response from AI model'));
            }
          } catch (parseError) {
            reject(new Error('Failed to parse AI response'));
          }
        });
      });

      req.on('error', (error) => {
        console.error('AI Request Error:', error);
        reject(new Error('Failed to connect to AI service'));
      });

      req.setTimeout(30000, () => {
        req.destroy();
        reject(new Error('AI request timed out'));
      });

      req.write(requestBody);
      req.end();
    });
  }

  // Generate content from template
  async generateFromTemplate(templatePrompt, userContext = '', conversationHistory = [], mode = 'content') {
    let finalMessage = templatePrompt;
    if (userContext) {
      finalMessage += `\n\nAdditional context from user: ${userContext}`;
    }
    return await this.chat(finalMessage, conversationHistory, mode);
  }
}

module.exports = new AIService();
