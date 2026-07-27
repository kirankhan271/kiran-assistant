// ============================================================
// Chat Model - Supabase Schema & Operations
// ============================================================
const { getSupabase } = require('../config/db');

class ChatModel {
  // Save a chat message and response
  static async create({ userId, sessionId, message, response, command, template, tokensUsed }) {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('chats')
      .insert([{
        user_id: userId,
        session_id: sessionId,
        message,
        response,
        command: command || null,
        template: template || null,
        tokens_used: tokensUsed || 0
      }])
      .select()
      .single();

    if (error) throw new Error(error.message);

    return {
      id: data.id,
      user_id: data.user_id,
      session_id: data.session_id,
      message: data.message,
      response: data.response,
      command: data.command,
      template: data.template,
      tokens_used: data.tokens_used,
      created_at: data.created_at
    };
  }

  // Get chat history for a user (recent conversations)
  static async getHistory(userId, limit = 50, offset = 0) {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('chats')
      .select('session_id, message, response, command, template, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw new Error(error.message);
    return data.reverse(); // chronological order for UI
  }

  // Get chat history by session
  static async getBySession(userId, sessionId) {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('chats')
      .select('message, response, command, template, created_at')
      .eq('user_id', userId)
      .eq('session_id', sessionId)
      .order('created_at', { ascending: true });

    if (error) throw new Error(error.message);
    return data;
  }

  // Get user's sessions list
  static async getSessions(userId) {
    // Supabase doesn't have aggregate directly exposed like Mongoose.
    // We can fetch sessions and group them manually, or use an RPC if we had one.
    // Given the constraints, let's just group manually in JS for now.
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('chats')
      .select('session_id, message, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: true });

    if (error) throw new Error(error.message);

    const sessionsMap = {};
    for (const chat of data) {
      if (!sessionsMap[chat.session_id]) {
        sessionsMap[chat.session_id] = {
          session_id: chat.session_id,
          first_message: chat.message,
          started_at: chat.created_at,
          last_message_at: chat.created_at,
          message_count: 0
        };
      }
      sessionsMap[chat.session_id].last_message_at = chat.created_at;
      sessionsMap[chat.session_id].message_count++;
    }

    const sessions = Object.values(sessionsMap).sort((a, b) => new Date(b.last_message_at) - new Date(a.last_message_at));
    return sessions.slice(0, 50);
  }

  // Delete a session
  static async deleteSession(userId, sessionId) {
    const supabase = getSupabase();
    const { error } = await supabase
      .from('chats')
      .delete()
      .eq('user_id', userId)
      .eq('session_id', sessionId);

    if (error) throw new Error(error.message);
  }

  // Get recent messages for AI context (memory)
  static async getRecentContext(userId, sessionId, limit = 10) {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('chats')
      .select('message, response')
      .eq('user_id', userId)
      .eq('session_id', sessionId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw new Error(error.message);
    return data.reverse();
  }

  // Save to favorites
  static async addFavorite(userId, chatId, title) {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('favorites')
      .insert([{
        user_id: userId,
        chat_id: chatId,
        title: title || 'Saved Idea'
      }])
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  }

  // Get favorites
  static async getFavorites(userId) {
    const supabase = getSupabase();
    const { data: favs, error } = await supabase
      .from('favorites')
      .select('id, title, created_at, chat_id')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);

    // Populate chat data manually since we don't have a complex join view set up
    const populated = await Promise.all(
      favs.map(async (f) => {
        const { data: chat } = await supabase
          .from('chats')
          .select('message, response')
          .eq('id', f.chat_id)
          .maybeSingle();

        return {
          id: f.id,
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
    const supabase = getSupabase();
    const { error } = await supabase
      .from('favorites')
      .delete()
      .eq('id', favoriteId)
      .eq('user_id', userId);

    if (error) throw new Error(error.message);
  }

  // Get total chat count (admin)
  static async totalCount() {
    const supabase = getSupabase();
    const { count, error } = await supabase
      .from('chats')
      .select('*', { count: 'exact', head: true });

    if (error) throw new Error(error.message);
    return count;
  }

  // Get chats today count (admin)
  static async todayCount() {
    const supabase = getSupabase();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const { count, error } = await supabase
      .from('chats')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', today.toISOString());

    if (error) throw new Error(error.message);
    return count;
  }

  // Get recent chats (admin)
  static async getRecentChats(limit = 50) {
    const supabase = getSupabase();
    // Using Supabase foreign keys to join
    const { data, error } = await supabase
      .from('chats')
      .select('id, message, response, command, created_at, users ( name, email )')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw new Error(error.message);

    return data.map(chat => ({
      id: chat.id,
      message: chat.message,
      response: chat.response,
      command: chat.command,
      created_at: chat.created_at,
      user_name: chat.users?.name,
      user_email: chat.users?.email
    }));
  }

  // Get dashboard stats (admin)
  static async getDashboardStats() {
    const supabase = getSupabase();
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    const [totalUsers, totalChats, activeUsers24h, activeUsers7d, chatsToday, totalFavorites] = await Promise.all([
      supabase.from('users').select('*', { count: 'exact', head: true }).eq('role', 'user').then(res => res.count),
      supabase.from('chats').select('*', { count: 'exact', head: true }).then(res => res.count),
      supabase.from('users').select('*', { count: 'exact', head: true }).eq('role', 'user').gte('last_login', oneDayAgo.toISOString()).then(res => res.count),
      supabase.from('users').select('*', { count: 'exact', head: true }).eq('role', 'user').gte('last_login', sevenDaysAgo.toISOString()).then(res => res.count),
      supabase.from('chats').select('*', { count: 'exact', head: true }).gte('created_at', today.toISOString()).then(res => res.count),
      supabase.from('favorites').select('*', { count: 'exact', head: true }).then(res => res.count)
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
    const supabase = getSupabase();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    startDate.setHours(0, 0, 0, 0);

    // Fetching all recent chats to group in JS since RPC isn't available
    const { data, error } = await supabase
      .from('chats')
      .select('created_at')
      .gte('created_at', startDate.toISOString());

    if (error) throw new Error(error.message);

    const dailyCounts = {};
    for (const chat of data) {
      const dateStr = chat.created_at.split('T')[0];
      dailyCounts[dateStr] = (dailyCounts[dateStr] || 0) + 1;
    }

    const stats = Object.keys(dailyCounts).map(date => ({
      date,
      count: dailyCounts[date]
    })).sort((a, b) => a.date.localeCompare(b.date));

    return stats;
  }
}

module.exports = ChatModel;
