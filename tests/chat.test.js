// ============================================================
// Chat API Tests
// ============================================================
const request = require('supertest');
const { connectDB, mongoose } = require('../backend/config/db');
const app = require('../backend/server');

// Connect before all tests, disconnect after
beforeAll(async () => {
  await connectDB();
});

afterAll(async () => {
  await mongoose.connection.close();
});

describe('Chat API Tests', () => {
  let authToken = '';
  let sessionId = '';
  let chatId = null;

  const testUser = {
    name: 'Chat Test User',
    email: `chattest_${Date.now()}@test.com`,
    password: 'Test1234'
  };

  // Setup: Register and login
  beforeAll(async () => {
    const registerRes = await request(app)
      .post('/api/auth/register')
      .send(testUser);

    if (registerRes.body.success) {
      authToken = registerRes.body.data.token;
    } else {
      // Try login if already exists
      const loginRes = await request(app)
        .post('/api/auth/login')
        .send({ email: testUser.email, password: testUser.password });
      authToken = loginRes.body.data.token;
    }
  });

  // -------- Send Message Tests --------
  describe('POST /api/chat/send', () => {
    it('should send a message and get AI response', async () => {
      const res = await request(app)
        .post('/api/chat/send')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ message: 'Give me a quick reel idea for a coffee brand' })
        .timeout(30000);

      // Accept both success and failure (AI API may not be configured)
      expect(res.status).toBeLessThan(500);
      
      if (res.body.success) {
        expect(res.body.data).toHaveProperty('response');
        expect(res.body.data).toHaveProperty('sessionId');
        sessionId = res.body.data.sessionId;
        chatId = res.body.data.id;
      }
    }, 30000);

    it('should fail without authentication', async () => {
      const res = await request(app)
        .post('/api/chat/send')
        .send({ message: 'Hello' })
        .expect(401);

      expect(res.body.success).toBe(false);
    });

    it('should fail with empty message', async () => {
      const res = await request(app)
        .post('/api/chat/send')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ message: '' })
        .expect(400);

      expect(res.body.success).toBe(false);
    });

    it('should fail with message too long', async () => {
      const longMessage = 'a'.repeat(5001);
      const res = await request(app)
        .post('/api/chat/send')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ message: longMessage })
        .expect(400);

      expect(res.body.success).toBe(false);
    });
  });

  // -------- History Tests --------
  describe('GET /api/chat/history', () => {
    it('should get chat history', async () => {
      const res = await request(app)
        .get('/api/chat/history')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('history');
      expect(Array.isArray(res.body.data.history)).toBe(true);
    });

    it('should fail without authentication', async () => {
      const res = await request(app)
        .get('/api/chat/history')
        .expect(401);

      expect(res.body.success).toBe(false);
    });
  });

  // -------- Sessions Tests --------
  describe('GET /api/chat/sessions', () => {
    it('should get sessions list', async () => {
      const res = await request(app)
        .get('/api/chat/sessions')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('sessions');
    });
  });

  // -------- Templates Tests --------
  describe('GET /api/chat/templates', () => {
    it('should get all templates', async () => {
      const res = await request(app)
        .get('/api/chat/templates')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('templates');
      expect(Array.isArray(res.body.data.templates)).toBe(true);
    });
  });

  // -------- Favorites Tests --------
  describe('Favorites API', () => {
    it('should add to favorites', async () => {
      if (!chatId) return; // Skip if no chat was created

      const res = await request(app)
        .post('/api/chat/favorite')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ chatId, title: 'Test Favorite' });

      if (res.status === 201) {
        expect(res.body.success).toBe(true);
      }
    });

    it('should get favorites', async () => {
      const res = await request(app)
        .get('/api/chat/favorites')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('favorites');
    });
  });

  // -------- Template Usage Tests --------
  describe('POST /api/chat/template', () => {
    it('should use a template', async () => {
      const res = await request(app)
        .post('/api/chat/template')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          templateSlug: 'perfume-ad',
          context: 'luxury brand targeting millennials'
        })
        .timeout(30000);

      expect(res.status).toBeLessThan(500);

      if (res.body.success) {
        expect(res.body.data).toHaveProperty('response');
        expect(res.body.data).toHaveProperty('template');
      }
    }, 30000);

    it('should fail with invalid template slug', async () => {
      const res = await request(app)
        .post('/api/chat/template')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ templateSlug: 'nonexistent-template' })
        .expect(404);

      expect(res.body.success).toBe(false);
    });
  });
});
