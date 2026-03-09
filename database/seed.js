// ============================================================
// MongoDB Seed Script - Admin User + Content Templates
// ============================================================
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ai_content_creator';

// ---- Inline schemas (self-contained script) ----
const userSchema = new mongoose.Schema(
  {
    name: String,
    email: { type: String, unique: true },
    password: String,
    avatar: { type: String, default: null },
    role: { type: String, default: 'user' },
    is_active: { type: Boolean, default: true },
    last_login: { type: Date, default: null }
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

const templateSchema = new mongoose.Schema(
  {
    name: String,
    slug: { type: String, unique: true },
    description: String,
    prompt_template: String,
    icon: { type: String, default: '📝' },
    category: { type: String, default: 'general' },
    is_active: { type: Boolean, default: true },
    usage_count: { type: Number, default: 0 }
  },
  { timestamps: { createdAt: 'created_at', updatedAt: false } }
);

const User = mongoose.model('User', userSchema);
const Template = mongoose.model('Template', templateSchema);

// ---- Seed data ----
const templates = [
  {
    name: 'Perfume Ad Reel',
    slug: 'perfume-ad',
    description: 'Generate a cinematic perfume advertisement reel concept with luxury aesthetics',
    prompt_template: 'Create a complete cinematic perfume advertisement reel concept. Include:\n\n🎬 **IDEA TITLE**: [Creative title]\n\n📝 **CONCEPT**: [Brief description of the ad concept]\n\n🎭 **STORYLINE**:\n- Opening scene\n- Build-up\n- Climax\n- Closing\n\n📸 **SCENE BREAKDOWN**:\n[Scene-by-scene description with timings]\n\n🎥 **CAMERA ANGLES**:\n[List specific camera movements and angles]\n\n💡 **LIGHTING SETUP**:\n[Detailed lighting arrangement]\n\n✂️ **EDITING TIPS**:\n[Post-production suggestions]\n\n🎵 **MUSIC SUGGESTION**:\n[Music mood and recommendations]\n\n📝 **CAPTION**:\n[Instagram/TikTok caption]\n\n#️⃣ **HASHTAGS**:\n[Relevant hashtags]',
    icon: '🧴',
    category: 'product'
  },
  {
    name: 'Food Reel',
    slug: 'food-reel',
    description: 'Create viral food content ideas with mouth-watering visuals',
    prompt_template: 'Create a complete viral food reel concept. Include:\n\n🎬 **IDEA TITLE**: [Creative title]\n\n📝 **CONCEPT**: [Food content concept]\n\n🍕 **FOOD STYLING**:\n[How to present the food]\n\n📸 **SHOT LIST**:\n[Detailed shot-by-shot breakdown]\n\n🎥 **CAMERA TECHNIQUES**:\n[Camera angles and movements for food]\n\n💡 **LIGHTING**:\n[Best lighting for food photography/video]\n\n✂️ **EDITING STYLE**:\n[Transitions, speed ramps, effects]\n\n🎵 **TRENDING AUDIO**:\n[Music/sound suggestions]\n\n📝 **CAPTION**:\n[Engaging caption]\n\n#️⃣ **HASHTAGS**:\n[Food-related hashtags]',
    icon: '🍕',
    category: 'food'
  },
  {
    name: 'Cinematic Travel Reel',
    slug: 'travel-reel',
    description: 'Design breathtaking travel content with cinematic techniques',
    prompt_template: 'Create a complete cinematic travel reel concept. Include:\n\n🎬 **IDEA TITLE**: [Creative title]\n\n📝 **CONCEPT**: [Travel content concept]\n\n🗺️ **LOCATION VIBES**:\n[Setting and atmosphere]\n\n📸 **SHOT LIST**:\n[Detailed cinematic shots]\n\n🎥 **CAMERA SETUP**:\n[Equipment and settings]\n\n💡 **GOLDEN HOUR TIPS**:\n[Best times and lighting]\n\n✂️ **EDITING STYLE**:\n[Color grading, transitions]\n\n🎵 **SOUNDTRACK**:\n[Music mood]\n\n📝 **CAPTION**:\n[Travel caption]\n\n#️⃣ **HASHTAGS**:\n[Travel hashtags]',
    icon: '✈️',
    category: 'travel'
  },
  {
    name: 'Product Advertisement',
    slug: 'product-ad',
    description: 'Create compelling product advertisement content',
    prompt_template: 'Create a complete product advertisement reel concept. Include:\n\n🎬 **IDEA TITLE**: [Creative title]\n\n📝 **CONCEPT**: [Product ad concept]\n\n🎯 **TARGET AUDIENCE**:\n[Who is this for]\n\n📸 **SHOT LIST**:\n[Product showcase shots]\n\n🎥 **CAMERA TECHNIQUES**:\n[Macro, slider, angles]\n\n💡 **LIGHTING SETUP**:\n[Professional product lighting]\n\n✂️ **EDITING**:\n[Post-production workflow]\n\n📊 **CALL TO ACTION**:\n[CTA suggestions]\n\n📝 **CAPTION**:\n[Sales caption]\n\n#️⃣ **HASHTAGS**:\n[Product hashtags]',
    icon: '📦',
    category: 'product'
  },
  {
    name: 'Motivational Reel',
    slug: 'motivational-reel',
    description: 'Create inspiring motivational content that resonates',
    prompt_template: 'Create a complete motivational reel concept. Include:\n\n🎬 **IDEA TITLE**: [Inspiring title]\n\n📝 **CONCEPT**: [Motivational theme]\n\n💪 **MESSAGE**:\n[Core motivational message]\n\n📸 **VISUAL STORYTELLING**:\n[Scene descriptions]\n\n🎥 **FILMING STYLE**:\n[Cinematic techniques]\n\n💡 **MOOD & TONE**:\n[Atmosphere description]\n\n✂️ **EDITING**:\n[Pacing, effects, text overlays]\n\n🎵 **AUDIO**:\n[Voiceover + music suggestions]\n\n📝 **CAPTION**:\n[Motivational caption]\n\n#️⃣ **HASHTAGS**:\n[Motivation hashtags]',
    icon: '💪',
    category: 'lifestyle'
  },
  {
    name: 'Photography Shot List',
    slug: 'photo-shot-list',
    description: 'Generate professional photography shot lists and setups',
    prompt_template: 'Create a complete photography shot list. Include:\n\n📸 **SHOOT TITLE**: [Creative title]\n\n📝 **CONCEPT**: [Photography concept]\n\n🎯 **STYLE**:\n[Photography style - editorial, street, portrait, etc.]\n\n📋 **SHOT LIST**:\n[Numbered list of shots with descriptions]\n\n🎥 **CAMERA SETTINGS**:\n[ISO, aperture, shutter speed recommendations]\n\n💡 **LIGHTING DIAGRAM**:\n[Lighting setup description]\n\n🎨 **COLOR PALETTE**:\n[Mood board colors]\n\n👗 **STYLING NOTES**:\n[Wardrobe/props suggestions]\n\n✂️ **POST-PROCESSING**:\n[Editing suggestions]\n\n📝 **CAPTION**:\n[Portfolio caption]\n\n#️⃣ **HASHTAGS**:\n[Photography hashtags]',
    icon: '📸',
    category: 'photography'
  },
  {
    name: 'YouTube Video Idea',
    slug: 'youtube-idea',
    description: 'Generate complete YouTube video concepts with SEO optimization',
    prompt_template: 'Create a complete YouTube video concept. Include:\n\n🎬 **VIDEO TITLE**: [SEO-optimized clickable title]\n\n📝 **CONCEPT**: [Video idea description]\n\n🎯 **TARGET AUDIENCE**:\n[Viewer demographics]\n\n📋 **VIDEO OUTLINE**:\n- Hook (0:00-0:30)\n- Intro (0:30-1:00)\n- Main Content\n- Call to Action\n- Outro\n\n🖼️ **THUMBNAIL IDEA**:\n[Thumbnail description]\n\n🎥 **FILMING TIPS**:\n[Camera setup and techniques]\n\n✂️ **EDITING STYLE**:\n[Editing approach]\n\n🔍 **SEO TAGS**:\n[YouTube tags]\n\n📝 **DESCRIPTION**:\n[Video description template]\n\n#️⃣ **HASHTAGS**:\n[YouTube hashtags]',
    icon: '🎬',
    category: 'youtube'
  },
  {
    name: 'TikTok Trend',
    slug: 'tiktok-trend',
    description: 'Create trending TikTok content ideas with viral potential',
    prompt_template: 'Create a trending TikTok content idea. Include:\n\n🎬 **IDEA TITLE**: [Catchy title]\n\n📝 **TREND CONCEPT**: [What trend to leverage]\n\n⏱️ **DURATION**: [Optimal video length]\n\n📸 **SHOT BREAKDOWN**:\n[Quick scene descriptions]\n\n🎵 **TRENDING SOUND**:\n[Audio suggestions]\n\n💃 **HOOK**:\n[First 3 seconds hook]\n\n✂️ **EDITING**:\n[Fast-paced editing tips]\n\n📈 **VIRAL STRATEGY**:\n[Best posting time, engagement tactics]\n\n📝 **CAPTION**:\n[Short TikTok caption]\n\n#️⃣ **HASHTAGS**:\n[Trending TikTok hashtags]',
    icon: '🎵',
    category: 'social'
  }
];

// ---- Main seed function ----
async function seed() {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected!\n');

    // --- Seed Admin User ---
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@contentcreator.ai';
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123456';

    const existingAdmin = await User.findOne({ email: adminEmail });
    if (existingAdmin) {
      console.log('👤 Admin user already exists — skipped.');
    } else {
      const salt = await bcrypt.genSalt(10);
      const hashed = await bcrypt.hash(adminPassword, salt);
      await User.create({
        name: 'Admin',
        email: adminEmail,
        password: hashed,
        role: 'admin',
        is_active: true
      });
      console.log(`👤 Admin user created → ${adminEmail}`);
    }

    // --- Seed Templates (upsert) ---
    let inserted = 0;
    let skipped = 0;
    for (const t of templates) {
      const exists = await Template.findOne({ slug: t.slug });
      if (exists) {
        skipped++;
      } else {
        await Template.create(t);
        inserted++;
      }
    }
    console.log(`📋 Templates: ${inserted} inserted, ${skipped} already existed.\n`);

    console.log('═══════════════════════════════════════════════');
    console.log('  ✅ Database seeded successfully!');
    console.log('═══════════════════════════════════════════════');
    console.log(`  Admin: ${adminEmail}`);
    console.log(`  Pass:  ${adminPassword}`);
    console.log(`  Templates: ${templates.length} total`);
    console.log('═══════════════════════════════════════════════\n');

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error.message);
    await mongoose.disconnect();
    process.exit(1);
  }
}

seed();
