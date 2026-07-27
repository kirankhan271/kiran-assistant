// ============================================================
// User Model - Supabase Schema & Operations
// ============================================================
const { getSupabase } = require('../config/db');
const bcrypt = require('bcryptjs');

class UserModel {
  // Create a new user
  static async create({ name, email, password }) {
    const supabase = getSupabase();
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const { data, error } = await supabase
      .from('users')
      .insert([{ name, email, password: hashedPassword }])
      .select()
      .single();

    if (error) throw new Error(error.message);

    return {
      id: data.id,
      name: data.name,
      email: data.email,
      role: data.role,
      created_at: data.created_at
    };
  }

  // Find user by email
  static async findByEmail(email) {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .maybeSingle();

    if (error) throw new Error(error.message);
    return data;
  }

  // Find user by ID
  static async findById(id) {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('users')
      .select('id, name, email, avatar, role, is_active, last_login, created_at, updated_at')
      .eq('id', id)
      .maybeSingle();

    if (error) throw new Error(error.message);
    return data;
  }

  // Update last login time
  static async updateLastLogin(id) {
    const supabase = getSupabase();
    const { error } = await supabase
      .from('users')
      .update({ last_login: new Date().toISOString() })
      .eq('id', id);

    if (error) console.error('Error updating last login:', error.message);
  }

  // Update user profile
  static async updateProfile(id, { name, avatar }) {
    const supabase = getSupabase();
    const updates = {};
    if (name) updates.name = name;
    if (avatar) updates.avatar = avatar;
    updates.updated_at = new Date().toISOString();

    if (Object.keys(updates).length === 1) return null; // Only updated_at

    const { data, error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', id)
      .select('id, name, email, avatar, role, is_active, last_login, created_at, updated_at')
      .single();

    if (error) throw new Error(error.message);
    return data;
  }

  // Change password
  static async changePassword(id, newPassword) {
    const supabase = getSupabase();
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);
    
    const { error } = await supabase
      .from('users')
      .update({ password: hashedPassword, updated_at: new Date().toISOString() })
      .eq('id', id);

    if (error) throw new Error(error.message);
  }

  // Compare password
  static async comparePassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }

  // Get all users (admin)
  static async findAll(page = 1, limit = 20) {
    const supabase = getSupabase();
    const offset = (page - 1) * limit;

    const { data: users, count, error } = await supabase
      .from('users')
      .select('id, name, email, avatar, role, is_active, last_login, created_at, updated_at', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw new Error(error.message);

    // Get total count of 'user' role specifically (optional, we got full count above)
    // Wait, the original code specifically counted 'user' role. Let's do that:
    const { count: roleCount, error: countError } = await supabase
      .from('users')
      .select('*', { count: 'exact', head: true })
      .eq('role', 'user');

    if (countError) throw new Error(countError.message);

    return {
      users,
      total: roleCount,
      page,
      totalPages: Math.ceil(roleCount / limit)
    };
  }

  // Get total user count
  static async count() {
    const supabase = getSupabase();
    const { count, error } = await supabase
      .from('users')
      .select('*', { count: 'exact', head: true })
      .eq('role', 'user');

    if (error) throw new Error(error.message);
    return count;
  }

  // Delete user (admin)
  static async delete(id) {
    const supabase = getSupabase();
    const { error } = await supabase
      .from('users')
      .delete()
      .eq('id', id)
      .neq('role', 'admin');

    if (error) throw new Error(error.message);
  }
}

module.exports = UserModel;
