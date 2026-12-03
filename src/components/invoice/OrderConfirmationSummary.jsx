import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Clock } from 'lucide-react';
import { formatMoney } from '../../lib/orderUtils';
import { STORE_CONFIG } from '../../lib/supabase';

export default function OrderConfirmationSummary({ order }) {
  return (
    <div className="cod-card">
      <div className="cod-status-badge cod-status-badge--pending">
        <Clock size={15} /> Pending Delivery Review
      </div>

      <div className="cod-head">
        <CheckCircle2 size={32} className="cod-accent-icon" />
        <div>
          <h1>Order Received!</h1>
          <p className="cod-muted">
            Reference <strong>{order.ref}</strong> · Cash on Delivery (COD)
          </p>
        </div>
      </div>

      <p className="cod-note">
        Thank you, <strong>{order.customer?.name}</strong>! We have received your order and sent an
        alert to our kitchen. Once we confirm your local delivery charge, we will email your
        official printable invoice to <strong>{order.customer?.email}</strong>.
      </p>

      <div className="cod-summary-box">
        <h3>Order Summary</h3>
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
            <strong>{order.subtotal_formatted || formatMoney(order.subtotal_in_cents, STORE_CONFIG.currency)}</strong>
          </div>
          <div>
            <span>Delivery Charges</span>
            <strong>Pending Review</strong>
          </div>
        </div>
      </div>

      <div className="cod-actions">
        <Link to="/" className="fb-btn fb-btn--dark">
          <ArrowLeft size={15} /> Back to Storefront
        </Link>
      </div>
    </div>
  );
}
