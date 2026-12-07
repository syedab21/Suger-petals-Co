import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock } from 'lucide-react';
import { useAdminAuth } from '../../contexts/AdminAuthContext';
import { STORE_CONFIG } from '../../lib/supabase';

export default function AdminLoginPage() {
  const { signIn } = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const fromLoc = location.state?.from;
  const from = fromLoc ? `${fromLoc.pathname}${fromLoc.search || ''}` : '/admin';

  const [email, setEmail] = useState(STORE_CONFIG.adminEmail || '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await signIn(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err?.message || 'Sign in failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="cod-page">
      <div className="cod-container" style={{ maxWidth: 460 }}>
        <div className="cod-topbar">
          <Link to="/" className="fb-btn fb-btn--ghost">
            <ArrowLeft size={15} /> Storefront
          </Link>
        </div>

        <form className="cod-card cod-form" onSubmit={handleSubmit}>
          <span className="fb-eyebrow">✦ {STORE_CONFIG.name} Admin</span>
          <h1>Admin Sign In</h1>
          {error && <div className="cod-alert cod-alert--error">{error}</div>}

          <label>
            Admin Email
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>

          <label>
            Password
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </label>

          <button type="submit" className="fb-btn fb-btn--primary" disabled={loading}>
            <Lock size={15} /> {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
