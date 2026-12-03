import { Navigate, useLocation } from 'react-router-dom';
import { useAdminAuth } from '../../contexts/AdminAuthContext';
import { isSupabaseConfigured } from '../../lib/supabase';

export default function ProtectedRoute({ children }) {
  const { isAdmin, loading } = useAdminAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="cod-page">
        <div className="cod-container">
          <div className="cod-card">Checking admin session…</div>
        </div>
      </div>
    );
  }

  // Allow local preview of admin UI only when Supabase env vars are not configured yet
  if (!isSupabaseConfigured) return children;

  if (!isAdmin) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  return children;
}
