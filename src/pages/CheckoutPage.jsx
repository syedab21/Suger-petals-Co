import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin, ShieldCheck, User } from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { createOrder } from '../api/orderService';
import { sendAdminOrderAlert, sendCustomerOrderReceivedEmail } from '../lib/emailTemplates';
import { encodeOrderPayload } from '../lib/orderUtils';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import ProductArt from '../components/common/ProductArt';
import CartDrawer from '../components/overlays/CartDrawer';

export default function CheckoutPage() {
  const { items, totalItems, subtotalFormatted, updateQty, clearCart } = useCart();
  const navigate = useNavigate();
  const submittingRef = useRef(false);

  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    city: '',
    zone: '',
    preferredDate: '',
    eggPreference: 'Eggless',
    note: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const updateField = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleNavigate = (sectionId) => {
    setMenuOpen(false);
    navigate('/');
    setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }, 120);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submittingRef.current || !items.length) return;
    submittingRef.current = true;
    setSubmitting(true);
    setError('');

    try {
      const result = await createOrder({ customer: form, items });
      if (!result.persisted) {
        setError(result.persistError || 'Could not save your order. Please try again.');
        submittingRef.current = false;
        setSubmitting(false);
        return;
      }

      await Promise.all([
        sendAdminOrderAlert(result),
        sendCustomerOrderReceivedEmail(result),
      ]);

      clearCart();
      const snapshot = encodeOrderPayload(result);
      navigate(`/success?checkout=success&ref=${encodeURIComponent(result.ref)}&data=${snapshot}`);
    } catch (err) {
      setError(err?.message || 'Unexpected error submitting order.');
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <div className="site-shell">
      <Navbar
        totalItems={totalItems}
        menuOpen={menuOpen}
        onToggleMenu={() => setMenuOpen((o) => !o)}
        onOpenCart={() => setCartOpen(true)}
        onNavigate={handleNavigate}
      />

      <main className="chk-page">
        <div className="chk-container">
          <header className="chk-header">
            <span className="chk-eyebrow">
              <span className="chk-eyebrow__line" /> ALMOST THERE
            </span>
            <h1 className="chk-title">Checkout</h1>
          </header>

          {!items.length ? (
            <div className="cod-card" style={{ textAlign: 'center', maxWidth: 520, margin: '0 auto' }}>
              <h2>Your tray is empty</h2>
              <p className="cod-muted">Add a cake, bento box, or cupcakes before checking out.</p>
              <Link to="/" className="fb-btn fb-btn--primary">
                Explore the menu
              </Link>
            </div>
          ) : (
            <div className="chk-grid">
              {/* Left: Light Contact & Delivery Form Card */}
              <form id="cod-checkout-form" className="chk-form-card" onSubmit={handleSubmit}>
                {error && <div className="cod-alert cod-alert--error">{error}</div>}

                <section className="chk-section">
                  <h2 className="chk-section__title">
                    <User size={18} /> Contact
                  </h2>
                  <div className="chk-row">
                    <label className="chk-field">
                      <span>Full name</span>
                      <input
                        required
                        value={form.name}
                        onChange={updateField('name')}
                        placeholder="Full Name"
                      />
                    </label>
                    <label className="chk-field">
                      <span>Phone</span>
                      <input
                        required
                        type="tel"
                        value={form.phone}
                        onChange={updateField('phone')}
                        placeholder="Phone Number"
                      />
                    </label>
                  </div>

                  <label className="chk-field">
                    <span>Email</span>
                    <input
                      required
                      type="email"
                      value={form.email}
                      onChange={updateField('email')}
                      placeholder="Email"
                    />
                  </label>
                </section>

                <section className="chk-section">
                  <h2 className="chk-section__title">
                    <MapPin size={18} /> Delivery
                  </h2>
                  <label className="chk-field">
                    <span>Address (Landmark)</span>
                    <input
                      required
                      value={form.address}
                      onChange={updateField('address')}
                      placeholder="Building / Villa No, Street Name"
                    />
                  </label>

                  <div className="chk-row">
                    <label className="chk-field">
                      <span>Street / City</span>
                      <input
                        required
                        value={form.city}
                        onChange={updateField('city')}
                        placeholder="Street Number / Doha"
                      />
                    </label>
                    <label className="chk-field">
                      <span>Zone</span>
                      <input
                        value={form.zone}
                        onChange={updateField('zone')}
                        placeholder="Zone"
                      />
                    </label>
                  </div>

                  <div className="chk-row">
                    <label className="chk-field">
                      <span>Preferred date</span>
                      <input
                        required
                        type="date"
                        value={form.preferredDate}
                        onChange={updateField('preferredDate')}
                      />
                    </label>
                    <label className="chk-field">
                      <span>Egg preference</span>
                      <select value={form.eggPreference} onChange={updateField('eggPreference')}>
                        <option value="Eggless">Eggless</option>
                        <option value="Egg">Egg</option>
                      </select>
                    </label>
                  </div>

                  <label className="chk-field">
                    <span>Cake note / personalization (optional)</span>
                    <textarea
                      value={form.note}
                      onChange={updateField('note')}
                      placeholder="A name for the cake, colours you love, or delivery notes…"
                    />
                  </label>
                </section>
              </form>

              {/* Right: Dark Order Summary Card */}
              <aside className="chk-summary-card">
                <h2 className="chk-summary__title">Order summary</h2>

                <ul className="chk-summary__items">
                  {items.map((item) => (
                    <li key={item.cartKey || item.id || item.name} className="chk-summary__item">
                      <div className="chk-summary__thumb">
                        {item.image ? (
                          <img src={item.image} alt={item.name} />
                        ) : (
                          <ProductArt type={item.type} />
                        )}
                      </div>
                      <div className="chk-summary__info">
                        <strong>{item.name}</strong>
                        {item.option && <span className="chk-summary__meta">{item.option}</span>}
                        <span className="chk-summary__meta">Qty {item.quantity}</span>
                      </div>
                      <div className="chk-summary__price">{item.price_formatted}</div>
                    </li>
                  ))}
                </ul>

                <div className="chk-summary__breakdown">
                  <div>
                    <span>Subtotal</span>
                    <strong>{subtotalFormatted}</strong>
                  </div>
                  <div>
                    <span>Shipping</span>
                    <span className="chk-summary__shipping">Delivery charges extra</span>
                  </div>
                </div>

                <div className="chk-summary__total">
                  <span>Total</span>
                  <strong>{subtotalFormatted}</strong>
                </div>

                <button
                  type="submit"
                  form="cod-checkout-form"
                  className="chk-place-btn"
                  disabled={submitting}
                >
                  {submitting ? 'Placing order…' : 'Place order'}
                </button>

                <div className="chk-summary__trust">
                  <ShieldCheck size={14} /> Secure COD order · freshly baked to order
                </div>
              </aside>
            </div>
          )}
        </div>
      </main>

      <Footer />

      <CartDrawer
        isOpen={cartOpen}
        items={items}
        totalItems={totalItems}
        onClose={() => setCartOpen(false)}
        onUpdateQty={updateQty}
        onCheckout={() => setCartOpen(false)}
        onExploreMenu={() => {
          setCartOpen(false);
          navigate('/');
        }}
      />
    </div>
  );
}
