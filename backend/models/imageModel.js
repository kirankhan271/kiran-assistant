// ============================================================
// Image Model - MongoDB/Mongoose Schema for Generated Images
// ============================================================
const { mongoose } = require('../config/db');

const imageSchema = new mongoose.Schema(
  {
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    prompt: { type: String, required: true },
    image_url: { type: String, required: true },
    session_id: { type: String, default: null }
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: false },
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

imageSchema.virtual('id').get(function () {
  return this._id.toHexString();
});

const GeneratedImage = mongoose.model('GeneratedImage', imageSchema);

class ImageModel {
  static async create({ userId, prompt, imageUrl, sessionId }) {
    const img = await GeneratedImage.create({
      user_id: userId,
      prompt,
      image_url: imageUrl,
      session_id: sessionId || null
    });
    return {
      id: img.id,
      user_id: userId,
      prompt,
      image_url: imageUrl,
      created_at: img.created_at
    };
  }

  static async getByUser(userId, limit = 20) {
    return await GeneratedImage.find({ user_id: userId })
      .sort({ created_at: -1 })
      .limit(limit)
      .lean();
  }

  static async count() {
    return await GeneratedImage.countDocuments();
  }
}

module.exports = ImageModel;
