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

const whatsappDigits = (import.meta.env.VITE_WHATSAPP_NUMBER || '97431609997').replace(/\D/g, '');

export const STORE_CONFIG = {
  name: import.meta.env.VITE_STORE_NAME || 'Sugar Petals Confectioneries',
  currency: (import.meta.env.VITE_STORE_CURRENCY || 'QAR').toUpperCase(),
  adminEmail: import.meta.env.VITE_ADMIN_EMAIL || 'neha.agrawal9@gmail.com',
  whatsappNumber: whatsappDigits,
  phoneDisplay: whatsappDigits.startsWith('974') && whatsappDigits.length === 11
    ? `+974 ${whatsappDigits.slice(3)}`
    : whatsappDigits ? `+${whatsappDigits}` : '',
  instagramUrl: (import.meta.env.VITE_INSTAGRAM_URL || '').trim(),
  instagramHandle: (import.meta.env.VITE_INSTAGRAM_HANDLE || '').trim(),
  logoUrl: import.meta.env.VITE_PUBLIC_LOGO_URL || '/images/brand/logo.jpeg',
};
