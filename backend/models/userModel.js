// ============================================================
// User Model - MongoDB/Mongoose Schema & Operations
// ============================================================
const { mongoose } = require('../config/db');
const bcrypt = require('bcryptjs');

// --- Mongoose Schema ---
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    password: { type: String, required: true },
    avatar: { type: String, default: null },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    is_active: { type: Boolean, default: true },
    last_login: { type: Date, default: null }
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Virtual: map _id → id for compatibility
userSchema.virtual('id').get(function () {
  return this._id.toHexString();
});

const User = mongoose.model('User', userSchema);

// --- Static helper class (keeps same API as before) ---
class UserModel {
  // Create a new user
  static async create({ name, email, password }) {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({ name, email, password: hashedPassword });

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      created_at: user.created_at
    };
  }

  // Find user by email
  static async findByEmail(email) {
    const user = await User.findOne({ email });
    return user ? user.toObject() : null;
  }

  // Find user by ID
  static async findById(id) {
    const user = await User.findById(id).select('-password');
    return user ? user.toObject() : null;
  }

  // Update last login time
  static async updateLastLogin(id) {
    await User.findByIdAndUpdate(id, { last_login: new Date() });
  }

  // Update user profile
  static async updateProfile(id, { name, avatar }) {
    const updates = {};
    if (name) updates.name = name;
    if (avatar) updates.avatar = avatar;
    if (Object.keys(updates).length === 0) return null;

    await User.findByIdAndUpdate(id, updates);
    return await UserModel.findById(id);
  }

  // Change password
  static async changePassword(id, newPassword) {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);
    await User.findByIdAndUpdate(id, { password: hashedPassword });
  }

  // Compare password
  static async comparePassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }

  // Get all users (admin)
  static async findAll(page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const users = await User.find()
      .select('-password')
      .sort({ created_at: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    const total = await User.countDocuments({ role: 'user' });

    return {
      users,
      total,
      page,
      totalPages: Math.ceil(total / limit)
    };
  }

  // Get total user count
  static async count() {
    return await User.countDocuments({ role: 'user' });
  }

  // Delete user (admin)
  static async delete(id) {
    await User.deleteOne({ _id: id, role: { $ne: 'admin' } });
  }
}

module.exports = UserModel;
