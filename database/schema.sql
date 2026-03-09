-- ============================================================
-- AI Content Creator Assistant - Database Schema
-- MySQL Database Setup
-- ============================================================

-- Create database
CREATE DATABASE IF NOT EXISTS ai_content_creator
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE ai_content_creator;

-- ============================================================
-- Users Table
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  avatar VARCHAR(500) DEFAULT NULL,
  role ENUM('user', 'admin') DEFAULT 'user',
  is_active TINYINT(1) DEFAULT 1,
  last_login DATETIME DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_role (role),
  INDEX idx_is_active (is_active)
) ENGINE=InnoDB;

-- ============================================================
-- Chat History Table
-- ============================================================
CREATE TABLE IF NOT EXISTS chat_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  session_id VARCHAR(36) NOT NULL,
  message TEXT NOT NULL,
  response TEXT NOT NULL,
  command VARCHAR(50) DEFAULT NULL,
  template VARCHAR(100) DEFAULT NULL,
  tokens_used INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id),
  INDEX idx_session_id (session_id),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB;

-- ============================================================
-- Favorites Table (Saved Content Ideas)
-- ============================================================
CREATE TABLE IF NOT EXISTS favorites (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  chat_id INT NOT NULL,
  title VARCHAR(255) DEFAULT 'Saved Idea',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (chat_id) REFERENCES chat_history(id) ON DELETE CASCADE,
  INDEX idx_user_favorites (user_id)
) ENGINE=InnoDB;

-- ============================================================
-- Content Templates Table
-- ============================================================
CREATE TABLE IF NOT EXISTS content_templates (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  prompt_template TEXT NOT NULL,
  icon VARCHAR(50) DEFAULT '📝',
  category VARCHAR(50) DEFAULT 'general',
  is_active TINYINT(1) DEFAULT 1,
  usage_count INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_slug (slug),
  INDEX idx_category (category)
) ENGINE=InnoDB;

-- ============================================================
-- Insert Default Admin User
-- Password: Admin@123456 (bcrypt hashed)
-- ============================================================
INSERT INTO users (name, email, password, role) VALUES
('Admin', 'admin@contentcreator.ai', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin')
ON DUPLICATE KEY UPDATE name = 'Admin';

-- ============================================================
-- Insert Default Content Templates
-- ============================================================
INSERT INTO content_templates (name, slug, description, prompt_template, icon, category) VALUES

('Perfume Ad Reel', 'perfume-ad', 
'Generate a cinematic perfume advertisement reel concept with luxury aesthetics',
'Create a complete cinematic perfume advertisement reel concept. Include:\n\n🎬 **IDEA TITLE**: [Creative title]\n\n📝 **CONCEPT**: [Brief description of the ad concept]\n\n🎭 **STORYLINE**:\n- Opening scene\n- Build-up\n- Climax\n- Closing\n\n📸 **SCENE BREAKDOWN**:\n[Scene-by-scene description with timings]\n\n🎥 **CAMERA ANGLES**:\n[List specific camera movements and angles]\n\n💡 **LIGHTING SETUP**:\n[Detailed lighting arrangement]\n\n✂️ **EDITING TIPS**:\n[Post-production suggestions]\n\n🎵 **MUSIC SUGGESTION**:\n[Music mood and recommendations]\n\n📝 **CAPTION**:\n[Instagram/TikTok caption]\n\n#️⃣ **HASHTAGS**:\n[Relevant hashtags]',
'🧴', 'product'),

('Food Reel', 'food-reel',
'Create viral food content ideas with mouth-watering visuals',
'Create a complete viral food reel concept. Include:\n\n🎬 **IDEA TITLE**: [Creative title]\n\n📝 **CONCEPT**: [Food content concept]\n\n🍕 **FOOD STYLING**:\n[How to present the food]\n\n📸 **SHOT LIST**:\n[Detailed shot-by-shot breakdown]\n\n🎥 **CAMERA TECHNIQUES**:\n[Camera angles and movements for food]\n\n💡 **LIGHTING**:\n[Best lighting for food photography/video]\n\n✂️ **EDITING STYLE**:\n[Transitions, speed ramps, effects]\n\n🎵 **TRENDING AUDIO**:\n[Music/sound suggestions]\n\n📝 **CAPTION**:\n[Engaging caption]\n\n#️⃣ **HASHTAGS**:\n[Food-related hashtags]',
'🍕', 'food'),

('Cinematic Travel Reel', 'travel-reel',
'Design breathtaking travel content with cinematic techniques',
'Create a complete cinematic travel reel concept. Include:\n\n🎬 **IDEA TITLE**: [Creative title]\n\n📝 **CONCEPT**: [Travel content concept]\n\n🗺️ **LOCATION VIBES**:\n[Setting and atmosphere]\n\n📸 **SHOT LIST**:\n[Detailed cinematic shots]\n\n🎥 **CAMERA SETUP**:\n[Equipment and settings]\n\n💡 **GOLDEN HOUR TIPS**:\n[Best times and lighting]\n\n✂️ **EDITING STYLE**:\n[Color grading, transitions]\n\n🎵 **SOUNDTRACK**:\n[Music mood]\n\n📝 **CAPTION**:\n[Travel caption]\n\n#️⃣ **HASHTAGS**:\n[Travel hashtags]',
'✈️', 'travel'),

('Product Advertisement', 'product-ad',
'Create compelling product advertisement content',
'Create a complete product advertisement reel concept. Include:\n\n🎬 **IDEA TITLE**: [Creative title]\n\n📝 **CONCEPT**: [Product ad concept]\n\n🎯 **TARGET AUDIENCE**:\n[Who is this for]\n\n📸 **SHOT LIST**:\n[Product showcase shots]\n\n🎥 **CAMERA TECHNIQUES**:\n[Macro, slider, angles]\n\n💡 **LIGHTING SETUP**:\n[Professional product lighting]\n\n✂️ **EDITING**:\n[Post-production workflow]\n\n📊 **CALL TO ACTION**:\n[CTA suggestions]\n\n📝 **CAPTION**:\n[Sales caption]\n\n#️⃣ **HASHTAGS**:\n[Product hashtags]',
'📦', 'product'),

('Motivational Reel', 'motivational-reel',
'Create inspiring motivational content that resonates',
'Create a complete motivational reel concept. Include:\n\n🎬 **IDEA TITLE**: [Inspiring title]\n\n📝 **CONCEPT**: [Motivational theme]\n\n💪 **MESSAGE**:\n[Core motivational message]\n\n📸 **VISUAL STORYTELLING**:\n[Scene descriptions]\n\n🎥 **FILMING STYLE**:\n[Cinematic techniques]\n\n💡 **MOOD & TONE**:\n[Atmosphere description]\n\n✂️ **EDITING**:\n[Pacing, effects, text overlays]\n\n🎵 **AUDIO**:\n[Voiceover + music suggestions]\n\n📝 **CAPTION**:\n[Motivational caption]\n\n#️⃣ **HASHTAGS**:\n[Motivation hashtags]',
'💪', 'lifestyle'),

('Photography Shot List', 'photo-shot-list',
'Generate professional photography shot lists and setups',
'Create a complete photography shot list. Include:\n\n📸 **SHOOT TITLE**: [Creative title]\n\n📝 **CONCEPT**: [Photography concept]\n\n🎯 **STYLE**:\n[Photography style - editorial, street, portrait, etc.]\n\n📋 **SHOT LIST**:\n[Numbered list of shots with descriptions]\n\n🎥 **CAMERA SETTINGS**:\n[ISO, aperture, shutter speed recommendations]\n\n💡 **LIGHTING DIAGRAM**:\n[Lighting setup description]\n\n🎨 **COLOR PALETTE**:\n[Mood board colors]\n\n👗 **STYLING NOTES**:\n[Wardrobe/props suggestions]\n\n✂️ **POST-PROCESSING**:\n[Editing suggestions]\n\n📝 **CAPTION**:\n[Portfolio caption]\n\n#️⃣ **HASHTAGS**:\n[Photography hashtags]',
'📸', 'photography'),

('YouTube Video Idea', 'youtube-idea',
'Generate complete YouTube video concepts with SEO optimization',
'Create a complete YouTube video concept. Include:\n\n🎬 **VIDEO TITLE**: [SEO-optimized clickable title]\n\n📝 **CONCEPT**: [Video idea description]\n\n🎯 **TARGET AUDIENCE**:\n[Viewer demographics]\n\n📋 **VIDEO OUTLINE**:\n- Hook (0:00-0:30)\n- Intro (0:30-1:00)\n- Main Content\n- Call to Action\n- Outro\n\n🖼️ **THUMBNAIL IDEA**:\n[Thumbnail description]\n\n🎥 **FILMING TIPS**:\n[Camera setup and techniques]\n\n✂️ **EDITING STYLE**:\n[Editing approach]\n\n🔍 **SEO TAGS**:\n[YouTube tags]\n\n📝 **DESCRIPTION**:\n[Video description template]\n\n#️⃣ **HASHTAGS**:\n[YouTube hashtags]',
'🎬', 'youtube'),

('TikTok Trend', 'tiktok-trend',
'Create trending TikTok content ideas with viral potential',
'Create a trending TikTok content idea. Include:\n\n🎬 **IDEA TITLE**: [Catchy title]\n\n📝 **TREND CONCEPT**: [What trend to leverage]\n\n⏱️ **DURATION**: [Optimal video length]\n\n📸 **SHOT BREAKDOWN**:\n[Quick scene descriptions]\n\n🎵 **TRENDING SOUND**:\n[Audio suggestions]\n\n💃 **HOOK**:\n[First 3 seconds hook]\n\n✂️ **EDITING**:\n[Fast-paced editing tips]\n\n📈 **VIRAL STRATEGY**:\n[Best posting time, engagement tactics]\n\n📝 **CAPTION**:\n[Short TikTok caption]\n\n#️⃣ **HASHTAGS**:\n[Trending TikTok hashtags]',
'🎵', 'social')

ON DUPLICATE KEY UPDATE name = VALUES(name);

-- ============================================================
-- Analytics View (for Admin Dashboard)
-- ============================================================
CREATE OR REPLACE VIEW v_dashboard_stats AS
SELECT
  (SELECT COUNT(*) FROM users WHERE role = 'user') AS total_users,
  (SELECT COUNT(*) FROM chat_history) AS total_chats,
  (SELECT COUNT(*) FROM users WHERE role = 'user' AND last_login >= DATE_SUB(NOW(), INTERVAL 24 HOUR)) AS active_users_24h,
  (SELECT COUNT(*) FROM users WHERE role = 'user' AND last_login >= DATE_SUB(NOW(), INTERVAL 7 DAY)) AS active_users_7d,
  (SELECT COUNT(*) FROM chat_history WHERE created_at >= DATE_SUB(NOW(), INTERVAL 24 HOUR)) AS chats_today,
  (SELECT COUNT(*) FROM favorites) AS total_favorites;
