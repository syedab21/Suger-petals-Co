import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useCategories } from '../../contexts/CategoryContext';

export default function AdminCategoriesPage() {
  const { categories, addCategory, removeCategory } = useCategories();
  const [name, setName] = useState('');
  const [tagline, setTagline] = useState('');
  const [error, setError] = useState('');

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setError('');
    try {
      await addCategory({ name, tagline });
      setName('');
      setTagline('');
    } catch (err) {
      setError(err?.message || 'Could not add category.');
    }
  };

  const handleDelete = async (cat) => {
    if (!window.confirm(`Remove category "${cat.name}"?`)) return;
    try {
      await removeCategory(cat.id);
    } catch (err) {
      setError(err?.message || 'Delete failed.');
    }
  };

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <span className="fb-eyebrow">✦ Taxonomy</span>
          <h1>Categories ({categories.length})</h1>
        </div>
      </div>

      {error && <div className="cod-alert cod-alert--error">{error}</div>}

      <form className="cod-card cod-form" onSubmit={handleAdd} style={{ maxWidth: 560, marginBottom: 24 }}>
        <h2>Add Category</h2>
        <div className="form-row">
          <label>
            Name *
            <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Tarts" />
          </label>
          <label>
            Tagline
            <input value={tagline} onChange={(e) => setTagline(e.target.value)} placeholder="Short subtitle" />
          </label>
        </div>
        <button type="submit" className="fb-btn fb-btn--primary">
          Add Category
        </button>
      </form>

      <div className="cod-card">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Slug</th>
              <th>Tagline</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {categories.map((cat) => (
              <tr key={cat.id}>
                <td><strong>{cat.name}</strong></td>
                <td><code>{cat.slug}</code></td>
                <td>{cat.tagline || '—'}</td>
                <td>
                  {cat.isCustom && (
                    <button
                      onClick={() => handleDelete(cat)}
                      className="admin-icon-btn"
                      aria-label={`Delete ${cat.name}`}
                    >
                      <Trash2 size={15} />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
