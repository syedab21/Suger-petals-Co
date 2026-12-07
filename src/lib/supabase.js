import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL?.trim();
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

export const isSupabaseConfigured = Boolean(url && anonKey);

export const supabase = isSupabaseConfigured
  ? createClient(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;

export const STORE_CONFIG = {
  name: import.meta.env.VITE_STORE_NAME || 'Delicious Delight',
  currency: (import.meta.env.VITE_STORE_CURRENCY || 'QAR').toUpperCase(),
  adminEmail: import.meta.env.VITE_ADMIN_EMAIL || 'delicious.delight.qa@gmail.com',
  logoUrl: import.meta.env.VITE_PUBLIC_LOGO_URL || '/images/brand/logo.jpeg',
};
