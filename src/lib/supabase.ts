import { createClient } from '@supabase/supabase-js';

const rawUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim().replace(/^["']|["']$/g, '');
const rawKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim().replace(/^["']|["']$/g, '');

const supabaseUrl = rawUrl.startsWith('https://')
  ? rawUrl
  : 'https://ruyvbrrxyvhdngzzvcpa.supabase.co';

const supabaseAnonKey = rawKey || 'sb_publishable_aaIfE-pUJ0XBPnQh0oZnjg_P-C9Qesx';

export const isDemoMode = !supabaseUrl || !supabaseAnonKey;

if (isDemoMode) {
  console.warn('⚠️ Running in Demo Mode (Mock Database). Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY.');
} else {
  console.log('⚡ Connected to Live Supabase:', supabaseUrl);
}

export const supabase = !isDemoMode
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;
