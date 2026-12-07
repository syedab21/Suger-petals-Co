import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Printer, Send, Trash2 } from 'lucide-react';
import {
  deleteOrder,
  ensureOrderInDatabase,
  fetchOrderByRef,
  finalizeOrderDelivery,
} from '../../api/orderService';
import {
  decodeOrderPayload,
  encodeOrderPayload,
  formatDeliveryFee,
  formatMoney,
} from '../../lib/orderUtils';
import { sendCustomerInvoiceEmail } from '../../lib/emailTemplates';
import { STORE_CONFIG } from '../../lib/supabase';

const DELIVERY_PRESETS = [
  { label: 'Free Delivery', cents: 0 },
  { label: 'QAR 15', cents: 1500 },
  { label: 'QAR 25', cents: 2500 },
  { label: 'QAR 35', cents: 3500 },
];

export default function AdminOrderReviewPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const encoded = params.get('data');

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [itemPricesQar, setItemPricesQar] = useState([]);
  const [deliveryQar, setDeliveryQar] = useState('25');
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      let found = await fetchOrderByRef(id);
      if (!found && encoded) {
        const decoded = decodeOrderPayload(encoded);
        if (decoded) found = await ensureOrderInDatabase(decoded);
      }
      if (active) {
        setOrder(found);
        setItemPricesQar(
          (found?.items || []).map((item) =>
            item.price_in_cents ? String(item.price_in_cents / 100) : '',
          ),
        );
        if (found?.delivery_charges_in_cents != null) {
          setDeliveryQar(String(found.delivery_charges_in_cents / 100));
        }
        setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id, encoded]);

  const liveTotals = useMemo(() => {
    const items = order?.items || [];
    const subtotalCents = items.reduce((sum, item, idx) => {
      const unitCents = Math.max(0, Math.round(Number(itemPricesQar[idx] || 0) * 100));
      return sum + unitCents * Math.max(1, Number(item.quantity || 1));
    }, 0);
    const deliveryCents = Math.max(0, Math.round(Number(deliveryQar || 0) * 100));
    return {
      subtotalCents,
      deliveryCents,
      totalCents: subtotalCents + deliveryCents,
    };
  }, [order, itemPricesQar, deliveryQar]);

  const updateItemPrice = (idx, value) => {
    setItemPricesQar((prev) => prev.map((v, i) => (i === idx ? value : v)));
  };

  const handleSendInvoice = async (e) => {
    e.preventDefault();
    if (!order) return;
    setSubmitting(true);
    setError('');
    setFeedback('');
    try {
      const deliveryCents = Math.max(0, Math.round(Number(deliveryQar || 0) * 100));
      const pricedItems = (order.items || []).map((item, idx) => ({
        ...item,
        price_in_cents: Math.max(0, Math.round(Number(itemPricesQar[idx] || 0) * 100)),
      }));
      const updated = await finalizeOrderDelivery(order, deliveryCents, pricedItems);
      setOrder(updated);
      const emailRes = await sendCustomerInvoiceEmail(updated);
      if (emailRes.sent) {
        setFeedback(`Invoice saved and emailed to ${updated.customer?.email}!`);
      } else {
        setError(
          `Invoice saved, but email failed (${emailRes.reason || 'unknown error'}). You can share the printable link below.`,
        );
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err?.message || 'Failed to finalize invoice.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteOrder = async () => {
    if (!order) return;
    if (!window.confirm(`Delete order/invoice ${order.ref}? This cannot be undone.`)) return;
    setDeleting(true);
    setError('');
    try {
      await deleteOrder(order.ref || order.id);
      navigate('/admin/orders', { replace: true });
    } catch (err) {
      setError(err?.message || 'Failed to delete order.');
      setDeleting(false);
    }
  };

  if (loading) return <div className="cod-card">Loading order…</div>;
  if (!order) {
    return (
      <div className="cod-card">
        <h2>Order not found</h2>
        <Link to="/admin/orders" className="fb-btn fb-btn--ghost">
          Back to Orders
        </Link>
      </div>
    );
  }

  const printableUrl = `/success?ref=${encodeURIComponent(order.ref)}&data=${encodeOrderPayload(
    order,
  )}&print=1`;

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <Link to="/admin/orders" className="admin-link">
            <ArrowLeft size={14} /> Back to Orders
          </Link>
          <h1>Review Order {order.ref}</h1>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {order.status === 'invoice_sent' && (
            <Link to={printableUrl} target="_blank" className="fb-btn fb-btn--ghost">
              <Printer size={15} /> Printable Invoice
            </Link>
          )}
          <button
            type="button"
            className="fb-btn fb-btn--ghost"
            onClick={handleDeleteOrder}
            disabled={deleting}
          >
            <Trash2 size={15} /> {deleting ? 'Deleting…' : 'Delete Invoice'}
          </button>
        </div>
      </div>

      {error && <div className="cod-alert cod-alert--error">{error}</div>}
      {feedback && <div className="cod-alert">{feedback}</div>}

      <div className="cod-grid">
        <div className="cod-card">
          <h2>Customer &amp; Order Details</h2>
          <p>
            <strong>{order.customer?.name}</strong> · {order.customer?.phone} ·{' '}
            {order.customer?.email}
            <br />
            {order.customer?.address}, {order.customer?.city}{' '}
            {order.customer?.zone ? `(${order.customer.zone})` : ''}
            {order.customer?.preferredDate && (
              <>
                <br />
                Preferred Date: <strong>{order.customer.preferredDate}</strong>
              </>
            )}
            {order.customer?.eggPreference && (
              <>
                <br />
                Preference: <strong>{order.customer.eggPreference}</strong>
              </>
            )}
            {order.customer?.note && (
              <>
                <br />
                Note: {order.customer.note}
              </>
            )}
          </p>

          <ul className="cod-items-list">
            {(order.items || []).map((item, idx) => {
              const unitCents = Math.max(0, Math.round(Number(itemPricesQar[idx] || 0) * 100));
              const qty = Math.max(1, Number(item.quantity || 1));
              return (
                <li key={`${item.id || item.name}-${idx}`}>
                  <span>
                    {item.name || item.title}
                    {item.weight && !(item.name || '').includes(item.weight)
                      ? ` · ${item.weight}`
                      : ''}{' '}
                    × {qty}
                  </span>
                  <strong>{formatMoney(unitCents * qty, STORE_CONFIG.currency)}</strong>
                </li>
              );
            })}
          </ul>
          <div className="cod-totals">
            <div>
              <span>Subtotal</span>
              <strong>{formatMoney(liveTotals.subtotalCents, STORE_CONFIG.currency)}</strong>
            </div>
            <div>
              <span>Delivery</span>
              <strong>{formatDeliveryFee(liveTotals.deliveryCents, STORE_CONFIG.currency)}</strong>
            </div>
            <div>
              <span>Grand Total</span>
              <strong>{formatMoney(liveTotals.totalCents, STORE_CONFIG.currency)}</strong>
            </div>
            <div>
              <span>Current Status</span>
              <strong>{order.status === 'invoice_sent' ? 'Invoice Sent' : 'Pending Review'}</strong>
            </div>
          </div>
        </div>

        <form className="cod-card cod-form" onSubmit={handleSendInvoice}>
          <h2>Step 2: Product Prices, Delivery &amp; Invoice</h2>
          <p className="cod-muted">
            Enter each product&apos;s unit price and delivery fee in {STORE_CONFIG.currency}, then
            send the official invoice to the customer.
          </p>

          <div className="review-price-list">
            {(order.items || []).map((item, idx) => (
              <label key={`${item.id || item.name}-${idx}`} className="review-price-row">
                <span>
                  {item.name || item.title}
                  {item.weight && !(item.name || '').includes(item.weight)
                    ? ` (${item.weight})`
                    : ''}{' '}
                  · Qty {item.quantity || 1} — Unit Price ({STORE_CONFIG.currency})
                </span>
                <input
                  type="number"
                  min="0"
                  step="any"
                  required
                  value={itemPricesQar[idx] ?? ''}
                  onChange={(e) => updateItemPrice(idx, e.target.value)}
                  placeholder="e.g. 180"
                />
              </label>
            ))}
          </div>

          <div className="admin-presets">
            {DELIVERY_PRESETS.map((preset) => (
              <button
                type="button"
                key={preset.label}
                className={`fb-btn ${
                  Number(deliveryQar) * 100 === preset.cents ? 'fb-btn--dark' : 'fb-btn--ghost'
                }`}
                onClick={() => setDeliveryQar(String(preset.cents / 100))}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <label>
            Delivery Fee ({STORE_CONFIG.currency})
            <input
              type="number"
              min="0"
              step="any"
              value={deliveryQar}
              onChange={(e) => setDeliveryQar(e.target.value)}
            />
          </label>

          <button type="submit" className="fb-btn fb-btn--primary" disabled={submitting}>
            <Send size={15} />{' '}
            {submitting ? 'Generating Invoice…' : 'Generate & Send Customer Invoice'}
          </button>
        </form>
      </div>
    </div>
  );
}
