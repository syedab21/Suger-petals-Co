import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { ClipboardList, FolderTree, LayoutDashboard, LogOut, Package, PlusCircle, Store } from 'lucide-react';
import { useAdminAuth } from '../../contexts/AdminAuthContext';
import { isSupabaseConfigured, STORE_CONFIG } from '../../lib/supabase';
import { logoUrl } from '../../data/media';
import { assetUrl } from '../../utils/assetUrl';

export default function AdminLayout() {
  const { user, signOut } = useAdminAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    navigate('/admin/login');
  };

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link to="/admin" className="admin-brand">
          <img src={assetUrl(logoUrl)} alt={STORE_CONFIG.name} className="brand-logo" />
          <div>
            <strong>{STORE_CONFIG.name}</strong>
            <span>Admin Studio</span>
          </div>
        </Link>

        <nav className="admin-nav">
          <NavLink to="/admin" end>
            <LayoutDashboard size={16} /> Dashboard
          </NavLink>
          <NavLink to="/admin/orders" end>
            <ClipboardList size={16} /> Orders &amp; Invoices
          </NavLink>
          <NavLink to="/admin/orders/new">
            <PlusCircle size={16} /> Create Order
          </NavLink>
          <NavLink to="/admin/products" end>
            <Package size={16} /> All Products
          </NavLink>
          <NavLink to="/admin/products/new">
            <PlusCircle size={16} /> Add New Product
          </NavLink>
          <NavLink to="/admin/categories">
            <FolderTree size={16} /> Categories
          </NavLink>
        </nav>

        <div className="admin-sidebar__foot">
          <Link to="/" className="admin-nav-link">
            <Store size={16} /> View Storefront
          </Link>
          {user && (
            <button onClick={handleLogout} className="admin-nav-link">
              <LogOut size={16} /> Sign Out
            </button>
          )}
        </div>
      </aside>

      <main className="admin-main">
        {!isSupabaseConfigured && (
          <div className="cod-alert">
            Local preview mode — configure <code>.env</code> with your Supabase &amp; EmailJS keys
            to enable live cloud persistence, Realtime sync, and admin auth.
          </div>
        )}
        <Outlet />
      </main>
    </div>
  );
}
