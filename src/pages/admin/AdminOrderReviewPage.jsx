import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Printer, Send } from 'lucide-react';
import {
  ensureOrderInDatabase,
  fetchOrderByRef,
  finalizeOrderDelivery,
} from '../../api/orderService';
import { decodeOrderPayload, encodeOrderPayload, formatMoney } from '../../lib/orderUtils';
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
  const [params] = useSearchParams();
  const encoded = params.get('data');

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deliveryQar, setDeliveryQar] = useState('25');
  const [submitting, setSubmitting] = useState(false);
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

  const handleSendInvoice = async (e) => {
    e.preventDefault();
    if (!order) return;
    setSubmitting(true);
    setError('');
    setFeedback('');
    try {
      const deliveryCents = Math.max(0, Math.round(Number(deliveryQar || 0) * 100));
      const updated = await finalizeOrderDelivery(order, deliveryCents);
      setOrder(updated);
      const emailRes = await sendCustomerInvoiceEmail(updated);
      setFeedback(
        emailRes.sent
          ? 'Invoice saved and emailed to customer!'
          : 'Invoice saved! (EmailJS not configured yet — you can share the printable link below.)',
      );
    } catch (err) {
      setError(err?.message || 'Failed to finalize invoice.');
    } finally {
      setSubmitting(false);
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
        {order.status === 'invoice_sent' && (
          <Link to={printableUrl} target="_blank" className="fb-btn fb-btn--ghost">
            <Printer size={15} /> Printable Invoice
          </Link>
        )}
      </div>

      {error && <div className="cod-alert cod-alert--error">{error}</div>}
      {feedback && <div className="cod-alert">{feedback}</div>}

      <div className="cod-grid">
        <div className="cod-card">
          <h2>Customer &amp; Items</h2>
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
            {(order.items || []).map((item, idx) => (
              <li key={`${item.id || item.name}-${idx}`}>
                <span>
                  {item.name || item.title} × {item.quantity}
                </span>
                <strong>
                  {item.price_formatted ||
                    formatMoney((item.price_in_cents || 0) * item.quantity, STORE_CONFIG.currency)}
                </strong>
              </li>
            ))}
          </ul>
          <div className="cod-totals">
            <div>
              <span>Subtotal</span>
              <strong>{order.subtotal_formatted}</strong>
            </div>
            <div>
              <span>Current Status</span>
              <strong>{order.status === 'invoice_sent' ? 'Invoice Sent' : 'Pending Review'}</strong>
            </div>
          </div>
        </div>

        <form className="cod-card cod-form" onSubmit={handleSendInvoice}>
          <h2>Step 2: Delivery Fee &amp; Official Invoice</h2>
          <p className="cod-muted">Choose a preset or enter a custom delivery fee in {STORE_CONFIG.currency}.</p>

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
              step="1"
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
