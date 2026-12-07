import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, RefreshCw } from 'lucide-react';
import { fetchOrders, syncUnsyncedLocalOrders } from '../../api/orderService';

export default function AdminOrdersListPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      await syncUnsyncedLocalOrders();
      const list = await fetchOrders();
      setOrders(list);
    } catch (err) {
      setError(err?.message || 'Unable to load orders.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <span className="fb-eyebrow">✦ 2-Step COD Workflow</span>
          <h1>Orders ({orders.length})</h1>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link to="/admin/orders/new" className="fb-btn fb-btn--primary">
            <Plus size={15} /> Create Order
          </Link>
          <button className="fb-btn fb-btn--ghost" onClick={load}>
            <RefreshCw size={15} /> Refresh &amp; Sync
          </button>
        </div>
      </div>

      {error && <div className="cod-alert cod-alert--error">{error}</div>}

      <div className="cod-card">
        {loading ? (
          <p className="cod-muted">Loading orders…</p>
        ) : !orders.length ? (
          <p className="cod-muted">No orders yet.</p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Ref</th>
                <th>Date</th>
                <th>Customer</th>
                <th>Status</th>
                <th>Delivery</th>
                <th>Total</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id || o.ref}>
                  <td><strong>{o.ref}</strong></td>
                  <td>{new Date(o.created_at).toLocaleDateString()}</td>
                  <td>
                    {o.customer?.name}
                    <div className="cod-muted">{o.customer?.phone}</div>
                  </td>
                  <td>
                    <span className={`cod-status-badge cod-status-badge--${o.status === 'invoice_sent' ? 'sent' : 'pending'}`}>
                      {o.status === 'invoice_sent' ? 'Invoice Sent' : 'Pending Review'}
                    </span>
                  </td>
                  <td>{o.delivery_charges_formatted || 'Pending'}</td>
                  <td>{o.total_formatted || o.subtotal_formatted}</td>
                  <td>
                    <Link to={`/admin/orders/${o.ref}`} className="admin-link">
                      Review →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
