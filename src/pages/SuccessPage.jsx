import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { fetchOrderByRef } from '../api/orderService';
import { decodeOrderPayload } from '../lib/orderUtils';
import OrderConfirmationSummary from '../components/invoice/OrderConfirmationSummary';
import InvoiceDocument from '../components/invoice/InvoiceDocument';

export default function SuccessPage() {
  const [params] = useSearchParams();
  const ref = params.get('ref');
  const encoded = params.get('data');
  const shouldPrint = params.get('print') === '1';

  const [order, setOrder] = useState(() => decodeOrderPayload(encoded));
  const [loading, setLoading] = useState(!order && Boolean(ref));

  useEffect(() => {
    if (!ref) return;
    let active = true;
    fetchOrderByRef(ref)
      .then((dbOrder) => {
        if (active && dbOrder) setOrder(dbOrder);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [ref]);

  useEffect(() => {
    if (shouldPrint && order?.status === 'invoice_sent') {
      const timer = setTimeout(() => window.print(), 450);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [shouldPrint, order?.status]);

  return (
    <div className="cod-page">
      <div className="cod-container">
        {loading ? (
          <div className="cod-card">Loading your order…</div>
        ) : !order ? (
          <div className="cod-card" style={{ textAlign: 'center' }}>
            <h1>Order not found</h1>
            <p className="cod-muted">Check your confirmation email link or return to the storefront.</p>
            <Link to="/" className="fb-btn fb-btn--dark">
              Back to Storefront
            </Link>
          </div>
        ) : order.status === 'invoice_sent' ? (
          <InvoiceDocument order={order} />
        ) : (
          <OrderConfirmationSummary order={order} />
        )}
      </div>
    </div>
  );
}
