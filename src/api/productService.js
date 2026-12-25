import { supabase, isSupabaseConfigured, STORE_CONFIG } from '../lib/supabase';
import { products as STATIC_PRODUCTS } from '../data/products';
import { formatMoney } from '../lib/orderUtils';

const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif']);
const MAX_UPLOAD_BYTES = 18 * 1024 * 1024;

export function normalizeProduct(row) {
  const priceInCents = Number(row.price_in_cents ?? 0);
  const saleInCents = row.sale_price_in_cents != null ? Number(row.sale_price_in_cents) : null;
  const currency = (row.currency || STORE_CONFIG.currency).toUpperCase();
  const categorySlug = (row.category_slug || row.category || 'cakes').toLowerCase();
  const categoryLabel =
    row.category || categorySlug.charAt(0).toUpperCase() + categorySlug.slice(1);

  return {
    id: row.id || `prod-${row.type || row.title || row.name}`,
    title: row.title || row.name,
    name: row.title || row.name,
    subtitle: row.subtitle || row.description || '',
    description: row.description || row.subtitle || '',
    category: categoryLabel,
    category_slug: categorySlug,
    type: row.type || categorySlug,
    emoji: row.emoji || '🍰',
    price_in_cents: priceInCents,
    sale_price_in_cents: saleInCents,
    currency,
    price_formatted: row.price_formatted || formatMoney(priceInCents, currency),
    sale_price_formatted:
      saleInCents != null ? row.sale_price_formatted || formatMoney(saleInCents, currency) : null,
    image: row.image || '',
    images: Array.isArray(row.images) ? row.images : [],
    badge: row.badge || '',
    inventory_quantity: row.inventory_quantity ?? 10,
    manage_inventory: row.manage_inventory ?? true,
    variants: Array.isArray(row.variants) ? row.variants : [],
  };
}

export const FALLBACK_PRODUCTS = STATIC_PRODUCTS.map((p, idx) =>
  normalizeProduct({
    id: `sp-${p.type || idx + 1}`,
    title: p.name,
    description: p.description,
    category: p.category,
    category_slug: p.category_slug || p.category.toLowerCase(),
    type: p.type,
    emoji: p.emoji,
    image: p.image || '',
    price_in_cents: 0,
  }),
);

export async function fetchProducts() {
  if (!isSupabaseConfigured) return FALLBACK_PRODUCTS;
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('created_at', { ascending: false });
  if (error || !data?.length) return FALLBACK_PRODUCTS;
  return data.map(normalizeProduct);
}

export async function fetchProductById(id) {
  const fallback = FALLBACK_PRODUCTS.find((p) => p.id === id) || null;
  if (!isSupabaseConfigured) return fallback;
  const { data, error } = await supabase.from('products').select('*').eq('id', id).maybeSingle();
  if (error || !data) return fallback;
  return normalizeProduct(data);
}

export async function upsertProduct(payload) {
  const currency = (payload.currency || STORE_CONFIG.currency).toLowerCase();
  const priceInCents = Math.max(0, Math.round(Number(payload.price_in_cents || 0)));
  const saleInCents =
    payload.sale_price_in_cents !== '' && payload.sale_price_in_cents != null
      ? Math.max(0, Math.round(Number(payload.sale_price_in_cents)))
      : null;

  const record = {
    id: payload.id || `prod-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    title: payload.title.trim(),
    subtitle: (payload.subtitle || '').trim(),
    description: (payload.description || '').trim(),
    price_in_cents: priceInCents,
    sale_price_in_cents: saleInCents,
    currency,
    price_formatted: formatMoney(priceInCents, currency),
    sale_price_formatted: saleInCents != null ? formatMoney(saleInCents, currency) : null,
    image: payload.image || '',
    images: payload.images || [],
    category_slug: (payload.category_slug || 'cream').toLowerCase(),
    badge: (payload.badge || '').trim() || null,
    inventory_quantity: Number(payload.inventory_quantity ?? 10),
    manage_inventory: Boolean(payload.manage_inventory ?? true),
    variants: payload.variants || [],
  };

  if (!isSupabaseConfigured) {
    throw new Error('Connect Supabase in .env to save products.');
  }

  const { data, error } = await supabase.from('products').upsert(record).select().single();
  if (error) throw error;
  return normalizeProduct(data);
}

export async function deleteProduct(id) {
  if (!isSupabaseConfigured) {
    throw new Error('Connect Supabase in .env to delete products.');
  }
  const { error } = await supabase.from('products').delete().eq('id', id);
  if (error) throw error;
}

export async function compressImageFile(file, maxDimension = 1200) {
  if (!ALLOWED_MIME.has(file.type)) {
    throw new Error('Unsupported image format. Use JPEG, PNG, WebP, AVIF, or GIF.');
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error('Image exceeds 18 MB limit.');
  }

  const bitmap = await createImageBitmap(file);
  const ratio = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * ratio));
  const height = Math.max(1, Math.round(bitmap.height * ratio));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  // Fill transparent PNG backgrounds with petal-ivory before JPEG encoding
  ctx.fillStyle = '#FEF6EF';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85));
  return blob;
}

export async function uploadProductImage(file, maxDimension = 1200) {
  const blob = await compressImageFile(file, maxDimension);
  if (!isSupabaseConfigured) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }

  const filePath = `uploads/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
  const { error } = await supabase.storage
    .from('product-images')
    .upload(filePath, blob, { contentType: 'image/jpeg', upsert: false });

  if (error) throw error;
  const { data } = supabase.storage.from('product-images').getPublicUrl(filePath);
  return data.publicUrl;
}
