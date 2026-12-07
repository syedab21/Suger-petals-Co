import emailjs from '@emailjs/browser';
import { STORE_CONFIG } from './supabase';
import {
  encodeOrderPayload,
  ensureEmailPayloadLimit,
  escapeHtml,
  formatDeliveryFee,
  formatMoney,
  minifyHtml,
} from './orderUtils';

const EMAILJS_CFG = {
  serviceId: import.meta.env.VITE_EMAILJS_SERVICE_ID?.trim(),
  adminTemplateId: import.meta.env.VITE_EMAILJS_ADMIN_TEMPLATE_ID?.trim(),
  customerTemplateId: import.meta.env.VITE_EMAILJS_CUSTOMER_TEMPLATE_ID?.trim(),
  orderReceivedTemplateId:
    import.meta.env.VITE_EMAILJS_ORDER_RECEIVED_TEMPLATE_ID?.trim() ||
    import.meta.env.VITE_EMAILJS_CUSTOMER_TEMPLATE_ID?.trim(),
  publicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY?.trim(),
};

export const isEmailJsConfigured = Boolean(
  EMAILJS_CFG.serviceId && EMAILJS_CFG.publicKey,
);

function buildItemsHtml(items, currency) {
  const rows = (items || [])
    .map((item) => {
      const name = item.name || item.title || '';
      const extras = [
        item.weight && !name.includes(item.weight) ? `Weight: ${item.weight}` : '',
        item.occasion && !name.includes(item.occasion) ? `Occasion: ${item.occasion}` : '',
        item.custom_name && !name.includes(item.custom_name) ? `Name: ${item.custom_name}` : '',
      ].filter(Boolean);
      const extraLine = extras.length
        ? `<div style="font-size:12px;color:#8E8657;margin-top:3px;">${escapeHtml(extras.join(' · '))}</div>`
        : '';
      return `<tr><td style="padding:8px 0;border-bottom:1px solid #C69753;">${escapeHtml(
        name,
      )}${extraLine}</td><td style="padding:8px;text-align:center;border-bottom:1px solid #C69753;">${escapeHtml(
        item.quantity,
      )}</td><td style="padding:8px 0;text-align:right;border-bottom:1px solid #C69753;">${escapeHtml(
        item.price_formatted || formatMoney((item.price_in_cents || 0) * item.quantity, currency),
      )}</td></tr>`;
    })
    .join('');

  return minifyHtml(
    `<table style="width:100%;border-collapse:collapse;font-family:sans-serif;font-size:14px;color:#756645;"><thead><tr><th style="text-align:left;padding-bottom:8px;border-bottom:2px solid #756645;">Item</th><th style="text-align:center;padding-bottom:8px;border-bottom:2px solid #756645;">Qty</th><th style="text-align:right;padding-bottom:8px;border-bottom:2px solid #756645;">Amount</th></tr></thead><tbody>${rows}</tbody></table>`,
  );
}

function buildCustomerHtml(customer) {
  const c = customer || {};
  return minifyHtml(
    `<div style="font-family:sans-serif;font-size:14px;color:#756645;line-height:1.6;"><strong>${escapeHtml(
      c.name,
    )}</strong><br/>${escapeHtml(c.email)} · ${escapeHtml(c.phone)}<br/>${escapeHtml(
      c.address,
    )}, ${escapeHtml(c.city)} ${c.zone ? `(${escapeHtml(c.zone)})` : ''}${
      c.preferredDate ? `<br/>Preferred Date: ${escapeHtml(c.preferredDate)}` : ''
    }${c.eggPreference ? `<br/>Diet: ${escapeHtml(c.eggPreference)}` : ''}${
      c.note ? `<br/>Note: ${escapeHtml(c.note)}` : ''
    }</div>`,
  );
}

function resolveAbsoluteUrl(url, origin) {
  const clean = String(url || '').trim();
  if (!clean) return '';
  if (/^https?:\/\//i.test(clean)) return clean;
  if (!origin) return clean;
  return `${origin}${clean.startsWith('/') ? '' : '/'}${clean}`;
}

export function buildEmailParams(order, mode) {
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const currency = STORE_CONFIG.currency;
  const encoded = encodeOrderPayload(order);
  const reviewUrl = `${origin}/admin/orders/${encodeURIComponent(order.ref)}`;
  const summaryUrl = `${origin}/success?ref=${encodeURIComponent(order.ref)}&data=${encoded}`;
  const printUrl = `${summaryUrl}&print=1`;
  const logoUrl = resolveAbsoluteUrl(STORE_CONFIG.logoUrl, origin);

  const itemsHtml = buildItemsHtml(order.items, currency);
  const customerHtml = buildCustomerHtml(order.customer);
  const subtotal = order.subtotal_formatted || formatMoney(order.subtotal_in_cents, currency);
  const delivery =
    order.delivery_charges_formatted ||
    formatDeliveryFee(order.delivery_charges_in_cents, currency);
  const total = order.total_formatted || formatMoney(order.total_in_cents, currency);

  const isAdmin = mode === 'admin_alert';
  const isReceived = mode === 'order_received';
  const isInvoice = mode === 'customer_invoice';

  const customerName = String(order.customer?.name || 'Customer').trim();

  const heading = isInvoice
    ? 'Your Order is Confirmed'
    : isReceived
      ? 'Order Request Received'
      : 'New Bakery Order Received';

  const subject = isInvoice
    ? `Your ${STORE_CONFIG.name} order ${order.ref} is confirmed`
    : isReceived
      ? `We received your ${STORE_CONFIG.name} order ${order.ref}`
      : `New order ${order.ref} from ${customerName}`;

  const statusMessage = isInvoice
    ? `Hi ${customerName}, your order is confirmed and scheduled with our kitchen. Here is your itemized order summary and delivery total.`
    : isReceived
      ? `Hi ${customerName}, thank you for ordering with ${STORE_CONFIG.name}. We will review your order and follow up with your confirmed total shortly.`
      : `A new customer order has been placed by ${customerName}. Open the admin panel to confirm pricing and send the customer invoice.`;

  const ctaUrl = isInvoice ? printUrl : isReceived ? summaryUrl : reviewUrl;
  const ctaLabel = isInvoice
    ? 'View Printable Invoice'
    : isReceived
      ? 'View Order Summary'
      : 'Open Order in Admin';

  const paymentHtml = isReceived
    ? minifyHtml(
        `<div style="font-family:sans-serif;font-size:14px;color:#756645;line-height:1.8;">Status: <strong style="color:#BB7352;">Pending Bakery Confirmation</strong><br/>Delivery Charges: <strong>To be confirmed</strong></div>`,
      )
    : minifyHtml(
        `<div style="font-family:sans-serif;font-size:14px;color:#756645;line-height:1.8;">Subtotal: <strong>${escapeHtml(
          subtotal,
        )}</strong><br/>Delivery: <strong>${escapeHtml(
          delivery,
        )}</strong><br/>Total Due on Delivery: <strong style="color:#BB7352;">${escapeHtml(total)}</strong></div>`,
      );

  const buttonHtml = minifyHtml(
    `<a href="${escapeHtml(
      ctaUrl,
    )}" style="display:inline-block;padding:11px 20px;background:#756645;color:#F2EBDF;text-decoration:none;border-radius:8px;font-weight:600;font-family:sans-serif;font-size:14px;">${escapeHtml(
      ctaLabel,
    )}</a>`,
  );

  const footerHtml = minifyHtml(
    `<p style="margin:20px 0 0;padding-top:14px;border-top:1px solid #C69753;font-size:12px;color:#8E8657;line-height:1.5;">${escapeHtml(
      STORE_CONFIG.name,
    )} · Doha, Qatar<br/>Questions about your order? Reply directly to ${escapeHtml(
      STORE_CONFIG.adminEmail,
    )}.</p>`,
  );

  const invoiceHtml = minifyHtml(
    `<div style="background:#F2EBDF;padding:24px;border-radius:12px;font-family:sans-serif;color:#756645;max-width:600px;"><h2 style="margin:0 0 8px;color:#756645;font-size:20px;">${escapeHtml(
      STORE_CONFIG.name,
    )}: ${escapeHtml(heading)}</h2><p style="margin:0 0 10px;font-size:14px;">Order Reference: <strong>${escapeHtml(
      order.ref,
    )}</strong></p><p style="margin:0 0 16px;font-size:14px;line-height:1.6;">${escapeHtml(
      statusMessage,
    )}</p>${customerHtml}<div style="margin:18px 0;">${itemsHtml}</div><div style="margin:18px 0;">${paymentHtml}</div><div style="margin-top:20px;">${buttonHtml}</div>${footerHtml}</div>`,
  );

  const plainItems = (order.items || [])
    .map((i) => `${i.name || i.title} x${i.quantity}`)
    .join(', ');

  const plainSummary = [
    `${STORE_CONFIG.name} - ${heading}`,
    `Order Ref: ${order.ref}`,
    `Items: ${plainItems}`,
    `Subtotal: ${subtotal} | Delivery: ${delivery} | Total: ${total}`,
    `View online: ${ctaUrl}`,
  ].join('\n');

  const toEmail = String(isAdmin ? STORE_CONFIG.adminEmail : order.customer?.email || '').trim();
  const replyTo = String(isAdmin ? order.customer?.email || '' : STORE_CONFIG.adminEmail || '').trim();

  return ensureEmailPayloadLimit({
    to_email: toEmail,
    email: toEmail,
    to_name: isAdmin ? `${STORE_CONFIG.name} Admin` : customerName,
    reply_to: replyTo,
    email_subject: subject,
    email_heading: heading,
    status_message: statusMessage,
    plain_summary: plainSummary,
    order_ref: order.ref,
    order_date: new Date(order.created_at || Date.now()).toLocaleDateString(),
    order_items: plainItems,
    order_subtotal: subtotal,
    delivery_charges: delivery,
    order_total: total,
    final_amount: total,
    item_count: String((order.items || []).reduce((s, i) => s + Number(i.quantity || 0), 0)),
    customer_name: customerName,
    customer_email: order.customer?.email || '',
    customer_phone: order.customer?.phone || '',
    delivery_address: order.customer?.address || '',
    delivery_city: order.customer?.city || '',
    delivery_zone: order.customer?.zone || '',
    gift_note: order.customer?.note || '',
    store_name: STORE_CONFIG.name,
    store_email: STORE_CONFIG.adminEmail,
    store_logo: logoUrl,
    review_url: reviewUrl,
    print_url: printUrl,
    invoice_url: printUrl,
    invoice_html: invoiceHtml,
    order_items_html: itemsHtml,
    customer_details_html: customerHtml,
    payment_breakdown_html: paymentHtml,
    review_button_html: buttonHtml,
  });
}

async function sendWithTimeout(templateId, params, timeoutMs = 15000) {
  if (!isEmailJsConfigured || !templateId) {
    return { sent: false, skipped: true, reason: 'EmailJS environment variables not configured' };
  }
  if (!params?.to_email) {
    return { sent: false, skipped: true, reason: 'Recipient email address is missing' };
  }
  const timer = new Promise((_, reject) =>
    setTimeout(() => reject(new Error('EmailJS request timed out')), timeoutMs),
  );
  try {
    await Promise.race([
      emailjs.send(EMAILJS_CFG.serviceId, templateId, params, { publicKey: EMAILJS_CFG.publicKey }),
      timer,
    ]);
    return { sent: true, skipped: false };
  } catch (err) {
    const detail = err?.text || err?.message || String(err);
    const reason = err?.status ? `EmailJS ${err.status}: ${detail}` : detail;
    console.warn('[EmailJS] Send failed (non-fatal):', reason, err);
    return { sent: false, skipped: false, reason };
  }
}

export function sendAdminOrderAlert(order) {
  const params = buildEmailParams(order, 'admin_alert');
  return sendWithTimeout(EMAILJS_CFG.adminTemplateId, params);
}

export function sendCustomerOrderReceivedEmail(order) {
  const params = buildEmailParams(order, 'order_received');
  return sendWithTimeout(EMAILJS_CFG.orderReceivedTemplateId, params);
}

export function sendCustomerInvoiceEmail(order) {
  const params = buildEmailParams(order, 'customer_invoice');
  return sendWithTimeout(EMAILJS_CFG.customerTemplateId, params);
}
