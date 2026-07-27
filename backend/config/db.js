// ============================================================
// Database Configuration - Supabase Connection
// ============================================================
const { createClient } = require('@supabase/supabase-js');

// These will be read from environment variables
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY;

let supabase = null;

function initSupabase() {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    console.error('❌ SUPABASE_URL or SUPABASE_ANON_KEY is missing in environment variables!');
    return false;
  }
  
  if (!supabase) {
    supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    console.log('✅ Supabase client initialized');
  }
  return true;
}

// Helper to get the client instances anywhere in the app
function getSupabase() {
  if (!supabase) {
    initSupabase();
  }
  return supabase;
}

module.exports = { initSupabase, getSupabase };
