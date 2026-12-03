import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useProducts } from '../../contexts/ProductContext';
import { useCategories } from '../../contexts/CategoryContext';
import { fetchOrders } from '../../api/orderService';

export default function AdminDashboardPage() {
  const { products } = useProducts();
  const { categories } = useCategories();
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    fetchOrders()
      .then(setOrders)
      .catch(() => {});
  }, []);

  const pendingCount = orders.filter((o) => o.status !== 'invoice_sent').length;
  const sentCount = orders.filter((o) => o.status === 'invoice_sent').length;

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <span className="fb-eyebrow">✦ Overview</span>
          <h1>Bakery Dashboard</h1>
        </div>
        <Link to="/admin/products/new" className="fb-btn fb-btn--primary">
          + New Product
        </Link>
      </div>

      <div className="admin-stats">
        <div className="admin-stat-card">
          <span>Products</span>
          <strong>{products.length}</strong>
        </div>
        <div className="admin-stat-card">
          <span>Categories</span>
          <strong>{categories.length}</strong>
        </div>
        <div className="admin-stat-card">
          <span>Pending Review</span>
          <strong>{pendingCount}</strong>
        </div>
        <div className="admin-stat-card">
          <span>Invoices Sent</span>
          <strong>{sentCount}</strong>
        </div>
      </div>

      <div className="cod-card" style={{ marginTop: 24 }}>
        <h2>Recent Orders</h2>
        {!orders.length ? (
          <p className="cod-muted">No orders placed yet.</p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Ref</th>
                <th>Customer</th>
                <th>Status</th>
                <th>Total</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {orders.slice(0, 6).map((o) => (
                <tr key={o.id || o.ref}>
                  <td>
                    <strong>{o.ref}</strong>
                  </td>
                  <td>{o.customer?.name || '—'}</td>
                  <td>
                    <span className={`cod-status-badge cod-status-badge--${o.status === 'invoice_sent' ? 'sent' : 'pending'}`}>
                      {o.status === 'invoice_sent' ? 'Invoice Sent' : 'Pending Review'}
                    </span>
                  </td>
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
