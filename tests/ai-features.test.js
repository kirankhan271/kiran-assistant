// ============================================================
// Tests for New AI Features - Mode Switch, Image Gen, Trends
// ============================================================
const request = require('supertest');
const app = require('../backend/server');
const { connectDB, mongoose } = require('../backend/config/db');

let token;
let sessionId;

// Connect to DB before tests
beforeAll(async () => {
  await connectDB();

  // Register or login a test user
  const regRes = await request(app).post('/api/auth/register').send({
    name: 'AI Test User',
    email: `aitest_${Date.now()}@test.com`,
    password: 'TestPass123!'
  });

  if (regRes.body.success) {
    token = regRes.body.data.token;
  } else {
    // User might exist, try login
    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'testuser@example.com',
      password: 'TestPass123!'
    });
    token = loginRes.body.data.token;
  }
});

// Disconnect after tests
afterAll(async () => {
  if (mongoose.connection.readyState === 1) {
    await mongoose.connection.close();
  }
});

// ==================== Mode Switch Tests ====================
describe('POST /api/ai/set-mode', () => {
  it('should switch to normal mode', async () => {
    const res = await request(app)
      .post('/api/ai/set-mode')
      .set('Authorization', `Bearer ${token}`)
      .send({ mode: 'normal' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.mode).toBe('normal');
  });

  it('should switch to content mode', async () => {
    const res = await request(app)
      .post('/api/ai/set-mode')
      .set('Authorization', `Bearer ${token}`)
      .send({ mode: 'content' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.mode).toBe('content');
  });

  it('should reject invalid mode', async () => {
    const res = await request(app)
      .post('/api/ai/set-mode')
      .set('Authorization', `Bearer ${token}`)
      .send({ mode: 'invalid' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('should require authentication', async () => {
    const res = await request(app)
      .post('/api/ai/set-mode')
      .send({ mode: 'normal' });

    expect(res.status).toBe(401);
  });
});

// ==================== Image Generation Tests ====================
describe('POST /api/ai/generate-image', () => {
  it('should generate an image with valid prompt', async () => {
    const res = await request(app)
      .post('/api/ai/generate-image')
      .set('Authorization', `Bearer ${token}`)
      .send({ prompt: 'A beautiful sunset over the ocean' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('imageUrl');
    expect(res.body.data).toHaveProperty('prompt');
    expect(res.body.data).toHaveProperty('sessionId');
    expect(res.body.data.imageUrl).toContain('pollinations.ai');

    sessionId = res.body.data.sessionId;
  });

  it('should reject empty prompt', async () => {
    const res = await request(app)
      .post('/api/ai/generate-image')
      .set('Authorization', `Bearer ${token}`)
      .send({ prompt: '' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('should reject missing prompt', async () => {
    const res = await request(app)
      .post('/api/ai/generate-image')
      .set('Authorization', `Bearer ${token}`)
      .send({});

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('should require authentication', async () => {
    const res = await request(app)
      .post('/api/ai/generate-image')
      .send({ prompt: 'test image' });

    expect(res.status).toBe(401);
  });
});

// ==================== Image History Tests ====================
describe('GET /api/ai/images', () => {
  it('should return user image history', async () => {
    const res = await request(app)
      .get('/api/ai/images')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('images');
    expect(Array.isArray(res.body.data.images)).toBe(true);
  });

  it('should require authentication', async () => {
    const res = await request(app).get('/api/ai/images');
    expect(res.status).toBe(401);
  });
});

// ==================== Trend Detection Tests ====================
describe('POST /api/ai/trends', () => {
  it('should detect trends without niche', async () => {
    const res = await request(app)
      .post('/api/ai/trends')
      .set('Authorization', `Bearer ${token}`)
      .send({ sessionId });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('response');
    expect(res.body.data.response.length).toBeGreaterThan(50);
  }, 30000); // 30s timeout for AI response

  it('should detect trends with a niche', async () => {
    const res = await request(app)
      .post('/api/ai/trends')
      .set('Authorization', `Bearer ${token}`)
      .send({ sessionId, niche: 'fitness' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('response');
  }, 30000);

  it('should require authentication', async () => {
    const res = await request(app)
      .post('/api/ai/trends')
      .send({});

    expect(res.status).toBe(401);
  });
});

// ==================== Chat with Mode Tests ====================
describe('POST /api/chat/send (with mode)', () => {
  it('should respond in normal mode', async () => {
    const res = await request(app)
      .post('/api/chat/send')
      .set('Authorization', `Bearer ${token}`)
      .send({
        message: 'What is 2+2?',
        sessionId: sessionId || 'test-session',
        mode: 'normal'
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('response');
  }, 30000);

  it('should respond in content mode', async () => {
    const res = await request(app)
      .post('/api/chat/send')
      .set('Authorization', `Bearer ${token}`)
      .send({
        message: 'Give me a reel idea for coffee brands',
        sessionId: sessionId || 'test-session',
        mode: 'content'
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('response');
  }, 30000);

  it('should default to content mode when mode is omitted', async () => {
    const res = await request(app)
      .post('/api/chat/send')
      .set('Authorization', `Bearer ${token}`)
      .send({
        message: 'hello',
        sessionId: sessionId || 'test-session'
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  }, 30000);
});
