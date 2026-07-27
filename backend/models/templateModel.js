// ============================================================
// Template Model - Supabase Operations
// ============================================================
const { getSupabase } = require('../config/db');

class TemplateModel {
  // Get all active templates
  static async findAll() {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('templates')
      .select('name, slug, description, icon, category, usage_count')
      .eq('is_active', true)
      .order('usage_count', { ascending: false });

    if (error) throw new Error(error.message);
    return data;
  }

  // Get template by slug
  static async findBySlug(slug) {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('templates')
      .select('*')
      .eq('slug', slug)
      .eq('is_active', true)
      .maybeSingle();

    if (error) throw new Error(error.message);
    return data;
  }

  // Increment usage count
  static async incrementUsage(slug) {
    // In Supabase, you can't natively $inc without a RPC (stored procedure).
    // We'll fetch the current count and update it.
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('templates')
      .select('usage_count')
      .eq('slug', slug)
      .maybeSingle();
      
    if (data) {
      await supabase
        .from('templates')
        .update({ usage_count: data.usage_count + 1 })
        .eq('slug', slug);
    }
  }

  // Get template by ID
  static async findById(id) {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('templates')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) throw new Error(error.message);
    return data;
  }
}

module.exports = TemplateModel;
