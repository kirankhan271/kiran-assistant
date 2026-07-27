// ============================================================
// Image Model - Supabase Schema for Generated Images
// ============================================================
const { getSupabase } = require('../config/db');

class ImageModel {
  static async create({ userId, prompt, imageUrl, sessionId }) {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('generated_images')
      .insert([{
        user_id: userId,
        prompt,
        image_url: imageUrl,
        session_id: sessionId || null
      }])
      .select()
      .single();

    if (error) throw new Error(error.message);

    return {
      id: data.id,
      user_id: data.user_id,
      prompt: data.prompt,
      image_url: data.image_url,
      created_at: data.created_at
    };
  }

  static async getByUser(userId, limit = 20) {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('generated_images')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw new Error(error.message);
    return data;
  }

  static async count() {
    const supabase = getSupabase();
    const { count, error } = await supabase
      .from('generated_images')
      .select('*', { count: 'exact', head: true });

    if (error) throw new Error(error.message);
    return count;
  }
}

module.exports = ImageModel;
