import { supabase, isSupabaseConfigured } from '../lib/supabase';

const CACHE_KEY = 'sp_categories_cache_v1';

export const DEFAULT_CATEGORIES = [
  { id: 'cat-fondant', slug: 'fondant', name: 'Fondant Cakes', tagline: 'Sculpted custom themes', image: '/images/custom/harry-potter-fondant-cake.jpg', isCustom: false },
  { id: 'cat-cream', slug: 'cream', name: 'Cream Cakes', tagline: 'Soft, floral & freshly piped', image: '/images/hero/sugar-petals-hero.jpg', isCustom: false },
  { id: 'cat-teacakes', slug: 'teacakes', name: 'Tea Time Cakes', tagline: 'Warm, tender loaf slices', image: '/images/teacakes/marble-tea-cake.jpg', isCustom: false },
  { id: 'cat-cupcakes', slug: 'cupcakes', name: 'Cupcakes', tagline: 'Little frosted celebrations', image: '/images/cupcakes/rose-swirl-cupcakes.jpg', isCustom: false },
  { id: 'cat-muffins', slug: 'muffins', name: 'Muffins', tagline: 'Golden-domed eggless bakes', image: '/images/muffins/bakery-muffins.jpg', isCustom: false },
  { id: 'cat-cakepops', slug: 'cakepops', name: 'Cake Pops', tagline: 'Hand-dipped bite-size joy', image: '/images/cakepops/hand-dipped-cake-pops.jpg', isCustom: false },
];

export function readCachedCategories() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return DEFAULT_CATEGORIES;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length ? parsed : DEFAULT_CATEGORIES;
  } catch {
    return DEFAULT_CATEGORIES;
  }
}

function writeCachedCategories(list) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(list));
  } catch {
    /* ignore quota errors */
  }
}

export async function fetchCategories() {
  if (!isSupabaseConfigured) return readCachedCategories();
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('created_at', { ascending: true });
  if (error || !data?.length) return readCachedCategories();
  writeCachedCategories(data);
  return data;
}

export async function createCategory(payload) {
  const slug = String(payload.slug || payload.name)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const record = {
    id: payload.id || `cat-${slug}-${Date.now().toString(36)}`,
    slug,
    name: payload.name.trim(),
    tagline: (payload.tagline || '').trim(),
    image: payload.image || '',
    keywords: payload.keywords || [],
    isCustom: true,
  };
  if (!isSupabaseConfigured) {
    const next = [...readCachedCategories(), record];
    writeCachedCategories(next);
    return record;
  }
  const { data, error } = await supabase.from('categories').insert(record).select().single();
  if (error) throw error;
  return data;
}

export async function deleteCategory(id) {
  if (!isSupabaseConfigured) {
    const next = readCachedCategories().filter((c) => c.id !== id);
    writeCachedCategories(next);
    return;
  }
  const { error } = await supabase.from('categories').delete().eq('id', id);
  if (error) throw error;
}
