export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function minifyHtml(html) {
  return String(html).replace(/\s+/g, ' ').replace(/>\s+</g, '><').trim();
}

export function formatMoney(cents, currency = 'QAR') {
  const num = Number(cents || 0);
  if (!num) return 'Price on request';
  const amount = num / 100;
  const formatted = Number.isInteger(amount) ? String(amount) : amount.toFixed(2);
  return `${currency.toUpperCase()} ${formatted}`;
}

export function formatDeliveryFee(cents, currency = 'QAR') {
  if (cents === null || cents === undefined) return 'Pending Review';
  const num = Number(cents);
  if (num === 0) return 'Free Delivery';
  const amount = num / 100;
  return `${currency.toUpperCase()} ${Number.isInteger(amount) ? amount : amount.toFixed(2)}`;
}

// Keep snapshots lean (no inline base64 images) so review/invoice URLs stay compact
export function stripHeavyFields(order) {
  if (!order) return order;
  return {
    id: order.id,
    ref: order.ref,
    status: order.status,
    customer: order.customer,
    items: (order.items || []).map((item) => ({
      id: item.id,
      name: item.name || item.title,
      option: item.option || '',
      weight: item.weight || '',
      occasion: item.occasion || '',
      custom_name: item.custom_name || item.customName || '',
      quantity: item.quantity,
      price_in_cents: item.price_in_cents || 0,
      price_formatted: item.price_formatted || formatMoney(item.price_in_cents || 0),
    })),
    subtotal_in_cents: order.subtotal_in_cents || 0,
    subtotal_formatted: order.subtotal_formatted,
    delivery_charges_in_cents: order.delivery_charges_in_cents ?? null,
    delivery_charges_formatted: order.delivery_charges_formatted ?? null,
    total_in_cents: order.total_in_cents || 0,
    total_formatted: order.total_formatted,
    payment_method: order.payment_method || 'Cash on Delivery (COD)',
    admin_review_token: order.admin_review_token,
    invoice_sent_at: order.invoice_sent_at || null,
    created_at: order.created_at,
  };
}

export function encodeOrderPayload(order) {
  const json = JSON.stringify(stripHeavyFields(order));
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeOrderPayload(encoded) {
  if (!encoded) return null;
  try {
    const padded = encoded.replace(/-/g, '+').replace(/_/g, '/');
    const padLen = (4 - (padded.length % 4)) % 4;
    const binary = atob(padded + '='.repeat(padLen));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return null;
  }
}

export function ensureEmailPayloadLimit(params, maxBytes = 42000) {
  const next = { ...params };
  const dropOrder = ['full_invoice_html', 'items_table_html', 'invoice_html'];
  for (const key of dropOrder) {
    if (JSON.stringify(next).length <= maxBytes) break;
    if (key in next) delete next[key];
  }
  return next;
}

export function generateOrderRef() {
  const now = new Date();
  const y = String(now.getFullYear()).slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `SP-${y}${m}${d}-${rand}`;
}

export function generateToken() {
  return Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2, 10);
}
