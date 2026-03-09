// ============================================================
// Template Model - MongoDB/Mongoose Schema & Operations
// ============================================================
const { mongoose } = require('../config/db');

// --- Mongoose Schema ---
const templateSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    description: { type: String, default: '' },
    prompt_template: { type: String, required: true },
    icon: { type: String, default: '📝' },
    category: { type: String, default: 'general', index: true },
    is_active: { type: Boolean, default: true },
    usage_count: { type: Number, default: 0 }
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: false },
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

templateSchema.virtual('id').get(function () {
  return this._id.toHexString();
});

const Template = mongoose.model('Template', templateSchema);

// --- Static helper class ---
class TemplateModel {
  // Get all active templates
  static async findAll() {
    return await Template.find({ is_active: true })
      .select('name slug description icon category usage_count')
      .sort({ usage_count: -1 })
      .lean();
  }

  // Get template by slug
  static async findBySlug(slug) {
    const doc = await Template.findOne({ slug, is_active: true });
    return doc ? doc.toObject() : null;
  }

  // Increment usage count
  static async incrementUsage(slug) {
    await Template.findOneAndUpdate({ slug }, { $inc: { usage_count: 1 } });
  }

  // Get template by ID
  static async findById(id) {
    const doc = await Template.findById(id);
    return doc ? doc.toObject() : null;
  }
}

module.exports = TemplateModel;
