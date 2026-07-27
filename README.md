# 🎬 AI Content Creator Assistant

A complete full-stack AI-powered chatbot designed specifically for **content creators** — videographers, photographers, reel creators, YouTubers, and social media marketers.

The assistant acts as your personal **creative director**, helping you generate viral content ideas, cinematic shot lists, captions, hashtags, and complete content strategies.

---

## 🌟 Features

### 💬 AI Chat Interface
- Modern ChatGPT-like chat UI with message bubbles
- Typing indicator with smooth animations
- Message history with session management
- Real-time AI responses from Groq (Llama 3.3 70B)

### 🔐 User Authentication
- JWT-based registration and login
- Password hashing with bcrypt
- Protected API routes
- User profile management

### 🧠 Chat Memory System
- Conversation history persisted in MySQL
- Context-aware responses (remembers previous messages)
- Session management (multiple conversations)

### 🎬 AI Content Creator Mode
- Trained system prompt for content strategy expertise
- Structured outputs with shot lists, lighting, editing tips
- Platform-specific recommendations (Instagram, TikTok, YouTube)

### ⚡ Smart Commands
| Command | Description |
|---------|-------------|
| `/reelidea` | Generate viral reel ideas |
| `/perfume_shoot` | Cinematic perfume ad concepts |
| `/product_shoot` | Product advertisement ideas |
| `/youtube_idea` | YouTube video concepts with SEO |
| `/tiktok_trend` | Trending TikTok content ideas |
| `/photography` | Professional photography shot lists |
| `/viral_caption` | Write viral captions |
| `/hashtags` | Strategic hashtag generation |
| `/content_strategy` | 7-day content strategy plan |

### 📋 Content Templates
Pre-built templates for quick generation:
- 🧴 Perfume Ad Reel
- 🍕 Food Reel
- ✈️ Cinematic Travel Reel
- 📦 Product Advertisement
- 💪 Motivational Reel
- 📸 Photography Shot List
- 🎬 YouTube Video Idea
- 🎵 TikTok Trend

### 📊 Admin Dashboard
- Total users, chats, and active user stats
- User management with delete capability
- Recent chat activity monitoring

### 🎨 Modern UI
- Dark/Light theme toggle
- Left sidebar with sessions and templates
- Mobile responsive design
- Smooth animations and transitions

### 🔒 Security
- bcrypt password hashing
- JWT token authentication
- Express rate limiting
- Input validation with express-validator
- Helmet security headers

### 🎁 Bonus Features
- 🎤 Voice input (Web Speech API)
- 📄 Export content ideas to PDF
- 📋 Copy to clipboard
- ⭐ Save favorite ideas

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | HTML, CSS, Vanilla JavaScript |
| Backend | Node.js, Express.js |
| Database | MySQL |
| AI Model | Groq API (Llama 3.3 70B — Free Tier) |
| Auth | JWT + bcrypt |
| Testing | Jest + Supertest |

---

## 📁 Project Structure

```
ai-content-creator-assistant/
├── backend/
│   ├── config/
│   │   └── db.js                  # MySQL connection pool
│   ├── controllers/
│   │   ├── authController.js      # Auth logic
│   │   ├── chatController.js      # Chat & template logic
│   │   └── adminController.js     # Admin dashboard logic
│   ├── middleware/
│   │   ├── auth.js                # JWT authentication
│   │   ├── rateLimiter.js         # Rate limiting
│   │   └── validator.js           # Input validation
│   ├── models/
│   │   ├── userModel.js           # User database operations
│   │   ├── chatModel.js           # Chat database operations
│   │   └── templateModel.js       # Template database operations
│   ├── routes/
│   │   ├── authRoutes.js          # Auth endpoints
│   │   ├── chatRoutes.js          # Chat endpoints
│   │   └── adminRoutes.js         # Admin endpoints
│   ├── services/
│   │   └── aiService.js           # Groq AI API integration
│   ├── utils/
│   │   └── systemPrompt.js        # AI system prompt & commands
│   └── server.js                  # Express server entry point
├── frontend/
│   ├── css/
│   │   ├── style.css              # Main styles
│   │   ├── auth.css               # Auth page styles
│   │   ├── admin.css              # Admin dashboard styles
│   │   └── responsive.css         # Mobile responsive styles
│   ├── js/
│   │   ├── utils.js               # Utility functions
│   │   ├── auth.js                # Auth module
│   │   ├── chat.js                # Chat module
│   │   ├── templates.js           # Templates module
│   │   ├── voice.js               # Voice input module
│   │   ├── export.js              # PDF export module
│   │   ├── admin.js               # Admin dashboard module
│   │   └── app.js                 # App initialization
│   └── pages/
│       ├── index.html             # Main chat page
│       ├── login.html             # Login page
│       ├── register.html          # Registration page
│       └── admin.html             # Admin dashboard
├── database/
│   └── schema.sql                 # Full MySQL schema
├── tests/
│   ├── auth.test.js               # Auth API tests
│   └── chat.test.js               # Chat API tests
├── .env                           # Environment variables
├── .env.example                   # Example environment config
├── .gitignore
├── package.json
└── README.md
```

---

## 🚀 Installation & Setup

### Prerequisites
- **Node.js** v18+ ([Download](https://nodejs.org/))
- **MySQL** v8+ ([Download](https://dev.mysql.com/downloads/))
- **Groq API Key** (Free) ([Get Key](https://console.groq.com/keys))

### Step 1: Clone / Navigate to Project

```bash
cd ai-content-creator-assistant
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Setup MySQL Database

Make sure MySQL is running, then execute the schema:

```bash
mysql -u root -p < database/schema.sql
```

Or manually in MySQL:

```sql
source /path/to/ai-content-creator-assistant/database/schema.sql;
```

### Step 4: Configure Environment Variables

Edit the `.env` file with your actual values:

```env
PORT=3000
NODE_ENV=development

# MySQL
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_actual_mysql_password
DB_NAME=ai_content_creator

# JWT
JWT_SECRET=change_this_to_a_random_secure_string
JWT_EXPIRES_IN=7d

# Groq AI API (Free)
AI_PROVIDER=groq
AI_API_KEY=your_groq_api_key_here
AI_MODEL=llama-3.3-70b-versatile
AI_API_URL=https://api.groq.com/openai/v1/chat/completions

# Admin
ADMIN_EMAIL=admin@contentcreator.ai
ADMIN_PASSWORD=Admin@123456
```

### Step 5: Get Groq API Key (Free)

1. Go to [https://console.groq.com/keys](https://console.groq.com/keys)
2. Create an account (free)
3. Generate a new API key
4. Paste it in `.env` as `AI_API_KEY`

### Step 6: Start the Server

**Development mode (with auto-reload):**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

### Step 7: Open in Browser

```
http://localhost:3000          → Chat Interface
http://localhost:3000/login    → Login Page
http://localhost:3000/register → Registration Page
http://localhost:3000/admin    → Admin Dashboard
```

---

## 🔑 Default Admin Credentials

| Field | Value |
|-------|-------|
| Email | `admin@contentcreator.ai` |
| Password | `Admin@123456` |

> ⚠️ Change these in production! The default admin password in the schema is a bcrypt placeholder — update it by registering a new admin or updating the hash.

---

## 📡 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get profile (auth required) |
| PUT | `/api/auth/profile` | Update profile |
| PUT | `/api/auth/password` | Change password |

### Chat
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/chat/send` | Send message to AI |
| POST | `/api/chat/template` | Use content template |
| GET | `/api/chat/history` | Get chat history |
| GET | `/api/chat/sessions` | Get sessions list |
| GET | `/api/chat/session/:id` | Get session messages |
| DELETE | `/api/chat/session/:id` | Delete session |
| GET | `/api/chat/templates` | Get all templates |
| POST | `/api/chat/favorite` | Save to favorites |
| GET | `/api/chat/favorites` | Get favorites |
| DELETE | `/api/chat/favorite/:id` | Remove favorite |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/dashboard` | Dashboard stats |
| GET | `/api/admin/users` | List all users |
| DELETE | `/api/admin/user/:id` | Delete user |
| GET | `/api/admin/chats` | Recent chats |
| GET | `/api/admin/stats` | Daily statistics |

---

## 📋 Example API Responses

### Register
```json
{
  "success": true,
  "message": "Registration successful! Welcome to AI Content Creator.",
  "data": {
    "user": {
      "id": 1,
      "name": "John Creator",
      "email": "john@example.com",
      "role": "user"
    },
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

### Chat Response
```json
{
  "success": true,
  "data": {
    "id": 42,
    "sessionId": "550e8400-e29b-41d4-a716-446655440000",
    "message": "Give me a cinematic perfume reel idea",
    "response": "🎬 **IDEA TITLE**: \"Whispers of Elegance\"...",
    "command": null,
    "tokensUsed": 856,
    "created_at": "2026-03-09T10:30:00.000Z"
  }
}
```

---

## 🧪 Testing

Run all tests:
```bash
npm test
```

Run specific test suites:
```bash
npm run test:auth   # Auth tests only
npm run test:chat   # Chat tests only
```

> **Note:** Tests require a running MySQL database with the schema loaded. Chat tests that call the AI API need a valid `AI_API_KEY` in `.env`.

---

## 🚀 Deployment Guide

### Option 1: Traditional VPS (DigitalOcean, AWS EC2, etc.)

1. SSH into your server
2. Install Node.js 18+ and MySQL 8+
3. Clone the project
4. Run `npm install --production`
5. Setup MySQL and run schema
6. Configure `.env` with production values
7. Use PM2 for process management:
   ```bash
   npm install -g pm2
   pm2 start backend/server.js --name "creator-ai"
   pm2 save
   ```
8. Setup Nginx as reverse proxy
9. Configure SSL with Let's Encrypt

### Option 2: Railway / Render

1. Push to GitHub
2. Connect to Railway or Render
3. Add MySQL addon/service
4. Set environment variables
5. Deploy

---

## 🛠️ Environment Variables Reference

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `PORT` | Server port | No | 3000 |
| `NODE_ENV` | Environment | No | development |
| `DB_HOST` | MySQL host | Yes | localhost |
| `DB_PORT` | MySQL port | No | 3306 |
| `DB_USER` | MySQL user | Yes | root |
| `DB_PASSWORD` | MySQL password | Yes | — |
| `DB_NAME` | Database name | Yes | ai_content_creator |
| `JWT_SECRET` | JWT signing secret | Yes | — |
| `JWT_EXPIRES_IN` | Token expiration | No | 7d |
| `AI_API_KEY` | Groq API key | Yes | — |
| `AI_MODEL` | AI model name | No | llama-3.3-70b-versatile |
| `AI_API_URL` | AI API endpoint | No | Groq default |
| `RATE_LIMIT_WINDOW_MS` | Rate limit window | No | 900000 |
| `RATE_LIMIT_MAX_REQUESTS` | Max requests/window | No | 100 |
| `ADMIN_EMAIL` | Default admin email | No | admin@contentcreator.ai |
| `ADMIN_PASSWORD` | Default admin pass | No | Admin@123456 |

---

## 📄 License

MIT License — free to use, modify, and distribute.

---

**Built by Kiran Rehman for Content Creators** 🎬📸✨
