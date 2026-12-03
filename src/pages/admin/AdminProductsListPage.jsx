import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useProducts } from '../../contexts/ProductContext';

export default function AdminProductsListPage() {
  const { products, removeProduct } = useProducts();
  const [error, setError] = useState('');

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.title}"?`)) return;
    setError('');
    try {
      await removeProduct(product.id);
    } catch (err) {
      setError(err?.message || 'Delete failed.');
    }
  };

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <span className="fb-eyebrow">✦ Catalog</span>
          <h1>Products ({products.length})</h1>
        </div>
        <Link to="/admin/products/new" className="fb-btn fb-btn--primary">
          <Plus size={15} /> Add Product
        </Link>
      </div>

      {error && <div className="cod-alert cod-alert--error">{error}</div>}

      <div className="cod-card">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td className="admin-prod-cell">
                  {p.image && <img src={p.image} alt={p.title} className="admin-thumb" />}
                  <div>
                    <strong>{p.title}</strong>
                    <div className="cod-muted">{p.description}</div>
                  </div>
                </td>
                <td>{p.category}</td>
                <td>{p.price_formatted}</td>
                <td>{p.inventory_quantity}</td>
                <td className="admin-row-actions">
                  <Link to={`/admin/products/${p.id}/edit`} className="admin-icon-btn" aria-label={`Edit ${p.title}`}>
                    <Pencil size={15} />
                  </Link>
                  <button
                    onClick={() => handleDelete(p)}
                    className="admin-icon-btn"
                    aria-label={`Delete ${p.title}`}
                  >
                    <Trash2 size={15} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
