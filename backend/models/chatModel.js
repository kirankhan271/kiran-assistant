// ============================================================
// Chat Model - MongoDB/Mongoose Schema & Operations
// ============================================================
const { mongoose } = require('../config/db');

// --- Chat History Schema ---
const chatSchema = new mongoose.Schema(
  {
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    session_id: { type: String, required: true, index: true },
    message: { type: String, required: true },
    response: { type: String, required: true },
    command: { type: String, default: null },
    template: { type: String, default: null },
    tokens_used: { type: Number, default: 0 }
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: false },
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

chatSchema.virtual('id').get(function () {
  return this._id.toHexString();
});

chatSchema.index({ created_at: -1 });

const Chat = mongoose.model('Chat', chatSchema);

// --- Favorites Schema ---
const favoriteSchema = new mongoose.Schema(
  {
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    chat_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Chat', required: true },
    title: { type: String, default: 'Saved Idea' }
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: false },
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

favoriteSchema.virtual('id').get(function () {
  return this._id.toHexString();
});

const Favorite = mongoose.model('Favorite', favoriteSchema);

// --- Static helper class ---
class ChatModel {
  // Save a chat message and response
  static async create({ userId, sessionId, message, response, command, template, tokensUsed }) {
    const chat = await Chat.create({
      user_id: userId,
      session_id: sessionId,
      message,
      response,
      command: command || null,
      template: template || null,
      tokens_used: tokensUsed || 0
    });

    return {
      id: chat.id,
      user_id: userId,
      session_id: sessionId,
      message,
      response,
      command,
      template,
      tokens_used: tokensUsed,
      created_at: chat.created_at
    };
  }

  // Get chat history for a user (recent conversations)
  static async getHistory(userId, limit = 50, offset = 0) {
    const rows = await Chat.find({ user_id: userId })
      .select('session_id message response command template created_at')
      .sort({ created_at: -1 })
      .skip(offset)
      .limit(limit)
      .lean();
    return rows.reverse(); // chronological order
  }

  // Get chat history by session
  static async getBySession(userId, sessionId) {
    return await Chat.find({ user_id: userId, session_id: sessionId })
      .select('message response command template created_at')
      .sort({ created_at: 1 })
      .lean();
  }

  // Get user's sessions list
  static async getSessions(userId) {
    return await Chat.aggregate([
      { $match: { user_id: new mongoose.Types.ObjectId(userId) } },
      {
        $group: {
          _id: '$session_id',
          first_message: { $first: '$message' },
          started_at: { $min: '$created_at' },
          last_message_at: { $max: '$created_at' },
          message_count: { $sum: 1 }
        }
      },
      { $sort: { last_message_at: -1 } },
      { $limit: 50 },
      {
        $project: {
          _id: 0,
          session_id: '$_id',
          first_message: 1,
          started_at: 1,
          last_message_at: 1,
          message_count: 1
        }
      }
    ]);
  }

  // Delete a session
  static async deleteSession(userId, sessionId) {
    await Chat.deleteMany({ user_id: userId, session_id: sessionId });
  }

  // Get recent messages for AI context (memory)
  static async getRecentContext(userId, sessionId, limit = 10) {
    const rows = await Chat.find({ user_id: userId, session_id: sessionId })
      .select('message response')
      .sort({ created_at: -1 })
      .limit(limit)
      .lean();
    return rows.reverse();
  }

  // Save to favorites
  static async addFavorite(userId, chatId, title) {
    const fav = await Favorite.create({
      user_id: userId,
      chat_id: chatId,
      title: title || 'Saved Idea'
    });
    return { id: fav.id, user_id: userId, chat_id: chatId, title: fav.title };
  }

  // Get favorites
  static async getFavorites(userId) {
    const favs = await Favorite.find({ user_id: userId })
      .sort({ created_at: -1 })
      .lean();

    // Populate chat data
    const populated = await Promise.all(
      favs.map(async (f) => {
        const chat = await Chat.findById(f.chat_id).select('message response').lean();
        return {
          id: f._id,
          title: f.title,
          created_at: f.created_at,
          message: chat ? chat.message : '',
          response: chat ? chat.response : ''
        };
      })
    );
    return populated;
  }

  // Remove from favorites
  static async removeFavorite(userId, favoriteId) {
    await Favorite.deleteOne({ _id: favoriteId, user_id: userId });
  }

  // Get total chat count (admin)
  static async totalCount() {
    return await Chat.countDocuments();
  }

  // Get chats today count (admin)
  static async todayCount() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return await Chat.countDocuments({ created_at: { $gte: today } });
  }

  // Get recent chats (admin)
  static async getRecentChats(limit = 50) {
    return await Chat.aggregate([
      { $sort: { created_at: -1 } },
      { $limit: limit },
      {
        $lookup: {
          from: 'users',
          localField: 'user_id',
          foreignField: '_id',
          as: 'user'
        }
      },
      { $unwind: { path: '$user', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          id: '$_id',
          message: 1,
          response: 1,
          command: 1,
          created_at: 1,
          user_name: '$user.name',
          user_email: '$user.email'
        }
      }
    ]);
  }

  // Get dashboard stats (admin)
  static async getDashboardStats() {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    const [totalUsers, totalChats, activeUsers24h, activeUsers7d, chatsToday, totalFavorites] =
      await Promise.all([
        mongoose.model('User').countDocuments({ role: 'user' }),
        Chat.countDocuments(),
        mongoose.model('User').countDocuments({ role: 'user', last_login: { $gte: oneDayAgo } }),
        mongoose.model('User').countDocuments({ role: 'user', last_login: { $gte: sevenDaysAgo } }),
        Chat.countDocuments({ created_at: { $gte: today } }),
        Favorite.countDocuments()
      ]);

    return {
      total_users: totalUsers,
      total_chats: totalChats,
      active_users_24h: activeUsers24h,
      active_users_7d: activeUsers7d,
      chats_today: chatsToday,
      total_favorites: totalFavorites
    };
  }

  // Get daily chat stats for chart (admin)
  static async getDailyStats(days = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    startDate.setHours(0, 0, 0, 0);

    return await Chat.aggregate([
      { $match: { created_at: { $gte: startDate } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$created_at' } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } },
      { $project: { _id: 0, date: '$_id', count: 1 } }
    ]);
  }
}

module.exports = ChatModel;
