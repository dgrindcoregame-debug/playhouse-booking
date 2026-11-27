// Konfigurasi Supabase PlayHouseStation
const SUPABASE_URL = 'https://kosgvmvwjngnasnppaua.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_-Y7wNbGgEUf1Mxdj02nUAg_av6GOWHU';

let supabaseClient = null;
if (typeof window !== 'undefined' && window.supabase && window.supabase.createClient) {
  supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}
