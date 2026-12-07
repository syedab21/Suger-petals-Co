import { supabase, isSupabaseConfigured, STORE_CONFIG } from '../lib/supabase';
import {
  formatDeliveryFee,
  formatMoney,
  generateOrderRef,
  generateToken,
} from '../lib/orderUtils';

const LOCAL_ORDERS_KEY = 'dd_local_orders_v1';
const FAIL_FAST_CODES = new Set(['PGRST205', '42501', '42P01']);

function sanitizeRef(ref) {
  return String(ref || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '');
}

export function readLocalOrders() {
  try {
    const raw = localStorage.getItem(LOCAL_ORDERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveLocalOrder(order, synced) {
  try {
    const existing = readLocalOrders();
    const record = { ...order, _synced: synced };
    const idx = existing.findIndex((o) => o.ref === order.ref || o.id === order.id);
    if (idx >= 0) existing[idx] = record;
    else existing.unshift(record);
    localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(existing.slice(0, 100)));
  } catch {
    /* ignore storage quota errors */
  }
}

async function insertOrderWithTimeout(row, timeoutMs = 10000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const { error } = await supabase
      .from('orders')
      .insert(row)
      .abortSignal(controller.signal);
    return { error };
  } finally {
    clearTimeout(timer);
  }
}

export async function createOrder({ customer, items }) {
  const currency = STORE_CONFIG.currency;
  const ref = generateOrderRef();
  const subtotalInCents = items.reduce(
    (sum, item) => sum + Number(item.price_in_cents || 0) * Number(item.quantity || 1),
    0,
  );

  const normalizedOrder = {
    id: ref,
    ref,
    status: 'pending_admin_review',
    customer,
    items: items.map((item) => ({
      id: item.id,
      name: item.name || item.title,
      option: item.option || '',
      weight: item.weight || '',
      occasion: item.occasion || '',
      custom_name: item.custom_name || item.customName || '',
      quantity: Number(item.quantity || 1),
      price_in_cents: Number(item.price_in_cents || 0),
      price_formatted: formatMoney(
        Number(item.price_in_cents || 0) * Number(item.quantity || 1),
        currency,
      ),
    })),
    subtotal_in_cents: subtotalInCents,
    subtotal_formatted: formatMoney(subtotalInCents, currency),
    delivery_charges_in_cents: null,
    delivery_charges_formatted: 'Pending Review',
    total_in_cents: subtotalInCents,
    total_formatted: formatMoney(subtotalInCents, currency),
    payment_method: 'Cash on Delivery (COD)',
    admin_review_token: generateToken(),
    invoice_sent_at: null,
    created_at: new Date().toISOString(),
  };

  if (!isSupabaseConfigured) {
    saveLocalOrder(normalizedOrder, false);
    return {
      ...normalizedOrder,
      persisted: true,
      localOnly: true,
      persistError: null,
    };
  }

  let lastError = null;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const { error } = await insertOrderWithTimeout(normalizedOrder, 10000);
      if (!error || error.code === '23505') {
        saveLocalOrder(normalizedOrder, true);
        return { ...normalizedOrder, persisted: true, persistError: null };
      }
      lastError = error;
      if (FAIL_FAST_CODES.has(error.code)) break;
    } catch (err) {
      lastError = err;
    }
    if (attempt === 0) await new Promise((r) => setTimeout(r, 1000));
  }

  saveLocalOrder(normalizedOrder, false);
  return {
    ...normalizedOrder,
    persisted: false,
    persistError: lastError?.message || 'Unable to save order to database.',
  };
}

export async function syncUnsyncedLocalOrders() {
  if (!isSupabaseConfigured) return { synced: 0 };
  const orders = readLocalOrders();
  let synced = 0;
  for (const entry of orders) {
    if (entry._synced) continue;
    const { _synced, ...row } = entry;
    try {
      const { error } = await insertOrderWithTimeout(row, 8000);
      if (!error || error.code === '23505') {
        saveLocalOrder(row, true);
        synced += 1;
      }
    } catch {
      /* retry on next boot */
    }
  }
  return { synced };
}

export async function fetchOrders() {
  if (!isSupabaseConfigured) return readLocalOrders();
  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function fetchOrderByRef(ref) {
  const clean = sanitizeRef(ref);
  if (!clean) return null;

  if (!isSupabaseConfigured) {
    return readLocalOrders().find((o) => o.ref === clean || o.id === clean) || null;
  }

  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .or(`ref.eq.${clean},id.eq.${clean}`)
    .maybeSingle();

  if (error) {
    return readLocalOrders().find((o) => o.ref === clean || o.id === clean) || null;
  }
  return data;
}

export async function ensureOrderInDatabase(snapshot) {
  if (!snapshot?.ref) return null;
  const existing = await fetchOrderByRef(snapshot.ref);
  if (existing) return existing;
  if (!isSupabaseConfigured) {
    saveLocalOrder(snapshot, false);
    return snapshot;
  }
  const { error } = await insertOrderWithTimeout(snapshot, 10000);
  if (error && error.code !== '23505') {
    console.warn('[ensureOrderInDatabase]', error.message);
    return snapshot;
  }
  saveLocalOrder(snapshot, true);
  return snapshot;
}

export function buildPricedOrderPatch(
  order,
  deliveryChargesInCents,
  updatedItems = null,
  currency = STORE_CONFIG.currency,
) {
  const deliveryCents = Math.max(0, Math.round(Number(deliveryChargesInCents || 0)));
  const sourceItems = Array.isArray(updatedItems) ? updatedItems : order.items || [];
  const normalizedItems = sourceItems.map((item) => {
    const qty = Math.max(1, Number(item.quantity || 1));
    const unitCents = Math.max(0, Math.round(Number(item.price_in_cents || 0)));
    return {
      ...item,
      quantity: qty,
      price_in_cents: unitCents,
      price_formatted: formatMoney(unitCents * qty, currency),
    };
  });

  const subtotalInCents = normalizedItems.reduce(
    (sum, item) => sum + item.price_in_cents * item.quantity,
    0,
  );
  const totalInCents = subtotalInCents + deliveryCents;

  return {
    items: normalizedItems,
    subtotal_in_cents: subtotalInCents,
    subtotal_formatted: formatMoney(subtotalInCents, currency),
    delivery_charges_in_cents: deliveryCents,
    delivery_charges_formatted: formatDeliveryFee(deliveryCents, currency),
    total_in_cents: totalInCents,
    total_formatted:
      totalInCents > 0 ? formatMoney(totalInCents, currency) : formatDeliveryFee(deliveryCents, currency),
    status: 'invoice_sent',
    invoice_sent_at: new Date().toISOString(),
  };
}

export async function finalizeOrderDelivery(order, deliveryChargesInCents, updatedItems = null) {
  const patch = buildPricedOrderPatch(order, deliveryChargesInCents, updatedItems);
  const updated = { ...order, ...patch };

  if (!isSupabaseConfigured) {
    saveLocalOrder(updated, false);
    return updated;
  }

  const { data, error } = await supabase
    .from('orders')
    .update(patch)
    .eq('id', order.id)
    .select()
    .single();

  if (error) throw error;
  saveLocalOrder(data, true);
  return data;
}

export async function createAdminCustomOrder({ customer, items, deliveryChargesInCents }) {
  const created = await createOrder({ customer, items });
  if (isSupabaseConfigured && !created.persisted) {
    throw new Error(created.persistError || 'Unable to save custom order to Supabase.');
  }
  return finalizeOrderDelivery(created, deliveryChargesInCents, created.items);
}

function removeLocalOrder(orderIdOrRef) {
  try {
    const clean = sanitizeRef(orderIdOrRef);
    const remaining = readLocalOrders().filter((o) => o.id !== clean && o.ref !== clean);
    localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(remaining));
  } catch {
    /* ignore storage errors */
  }
}

export async function deleteOrder(orderIdOrRef) {
  const clean = sanitizeRef(orderIdOrRef);
  if (!clean) throw new Error('Invalid order reference.');

  if (isSupabaseConfigured) {
    const { error } = await supabase
      .from('orders')
      .delete()
      .or(`id.eq.${clean},ref.eq.${clean}`);
    if (error) throw error;
  }

  removeLocalOrder(clean);
  return { deleted: true, ref: clean };
}
