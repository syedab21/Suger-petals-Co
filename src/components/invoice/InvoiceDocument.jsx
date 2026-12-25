import { Link } from 'react-router-dom';
import { ArrowLeft, Printer } from 'lucide-react';
import { formatDeliveryFee, formatMoney } from '../../lib/orderUtils';
import { STORE_CONFIG } from '../../lib/supabase';
import { logoUrl } from '../../data/media';
import { assetUrl } from '../../utils/assetUrl';

export default function InvoiceDocument({ order }) {
  const c = order.customer || {};
  const currency = STORE_CONFIG.currency;
  const delivery =
    order.delivery_charges_formatted ||
    formatDeliveryFee(order.delivery_charges_in_cents, currency);
  const total = order.total_formatted || formatMoney(order.total_in_cents, currency);

  return (
    <div className="invoice-sheet">
      <div className="invoice-toolbar no-print">
        <Link to="/" className="fb-btn fb-btn--ghost">
          <ArrowLeft size={15} /> Storefront
        </Link>
        <button className="fb-btn fb-btn--primary" onClick={() => window.print()}>
          <Printer size={15} /> Print / Save PDF
        </button>
      </div>

      <header className="invoice-header">
        <div className="invoice-brand">
          <img src={assetUrl(logoUrl)} alt={`${STORE_CONFIG.name} logo`} className="brand-logo" />
          <div>
            <h1>{STORE_CONFIG.name}</h1>
            <span>Official Customer Invoice · Cash on Delivery</span>
          </div>
        </div>
        <div className="invoice-meta">
          <div>
            <span>Invoice Ref</span>
            <strong>{order.ref}</strong>
          </div>
          <div>
            <span>Date</span>
            <strong>{new Date(order.invoice_sent_at || order.created_at || Date.now()).toLocaleDateString()}</strong>
          </div>
        </div>
      </header>

      <section className="invoice-customer">
        <div>
          <h3>Bill &amp; Deliver To</h3>
          <p>
            <strong>{c.name}</strong>
            <br />
            {c.email} · {c.phone}
            <br />
            {c.address}, {c.city} {c.zone ? `(${c.zone})` : ''}
          </p>
        </div>
        <div>
          <h3>Order Details</h3>
          <p>
            Payment: <strong>{order.payment_method || 'Cash on Delivery (COD)'}</strong>
            {c.preferredDate && (
              <>
                <br />
                Preferred Date: <strong>{c.preferredDate}</strong>
              </>
            )}
            {c.eggPreference && (
              <>
                <br />
                Preference: <strong>{c.eggPreference}</strong>
              </>
            )}
            {c.note && (
              <>
                <br />
                Note: {c.note}
              </>
            )}
          </p>
        </div>
      </section>

      <table className="invoice-table">
        <thead>
          <tr>
            <th>Item</th>
            <th>Qty</th>
            <th>Amount</th>
          </tr>
        </thead>
        <tbody>
          {(order.items || []).map((item, idx) => (
            <tr key={`${item.id || item.name}-${idx}`}>
              <td>{item.name || item.title}</td>
              <td>{item.quantity}</td>
              <td>
                {item.price_formatted ||
                  formatMoney((item.price_in_cents || 0) * item.quantity, currency)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="invoice-totals">
        <div>
          <span>Subtotal</span>
          <strong>{order.subtotal_formatted || formatMoney(order.subtotal_in_cents, currency)}</strong>
        </div>
        <div>
          <span>Delivery Charges</span>
          <strong>{delivery}</strong>
        </div>
        <div className="invoice-totals__grand">
          <span>Total Due (COD)</span>
          <strong>{total}</strong>
        </div>
      </div>

      <footer className="invoice-footer">
        Thank you for ordering from {STORE_CONFIG.name}. Freshly baked to order with zero preservatives.
      </footer>
    </div>
  );
}
