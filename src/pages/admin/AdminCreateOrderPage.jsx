import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Plus, Printer, Send, Trash2 } from 'lucide-react';
import { createAdminCustomOrder } from '../../api/orderService';
import { sendCustomerInvoiceEmail } from '../../lib/emailTemplates';
import { encodeOrderPayload, formatDeliveryFee, formatMoney } from '../../lib/orderUtils';
import { STORE_CONFIG } from '../../lib/supabase';

const DELIVERY_PRESETS = [
  { label: 'Free Delivery', cents: 0 },
  { label: 'QAR 15', cents: 1500 },
  { label: 'QAR 25', cents: 2500 },
  { label: 'QAR 35', cents: 3500 },
];

const emptyItem = () => ({
  title: '',
  weight: '1 kg',
  flavour: '',
  diet: '100% Eggless',
  details: '',
  quantity: '1',
  price_qar: '',
});

const INITIAL_CUSTOMER = {
  name: '',
  email: '',
  phone: '',
  address: '',
  city: 'Doha',
  zone: '',
  preferredDate: '',
  note: '',
};

export default function AdminCreateOrderPage() {
  const [customer, setCustomer] = useState(INITIAL_CUSTOMER);
  const [items, setItems] = useState([emptyItem()]);
  const [deliveryQar, setDeliveryQar] = useState('25');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [createdOrder, setCreatedOrder] = useState(null);
  const [emailStatus, setEmailStatus] = useState('');

  const updateCustomer = (key) => (e) => {
    setCustomer((prev) => ({ ...prev, [key]: e.target.value }));
  };

  const updateItem = (idx, key, val) => {
    setItems((prev) => prev.map((item, i) => (i === idx ? { ...item, [key]: val } : item)));
  };

  const addItem = () => setItems((prev) => [...prev, emptyItem()]);

  const removeItem = (idx) =>
    setItems((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev));

  const totals = useMemo(() => {
    const subtotalCents = items.reduce((sum, item) => {
      const unitCents = Math.max(0, Math.round(Number(item.price_qar || 0) * 100));
      const qty = Math.max(1, Number(item.quantity || 1));
      return sum + unitCents * qty;
    }, 0);
    const deliveryCents = Math.max(0, Math.round(Number(deliveryQar || 0) * 100));
    return {
      subtotalCents,
      deliveryCents,
      totalCents: subtotalCents + deliveryCents,
    };
  }, [items, deliveryQar]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setEmailStatus('');
    try {
      const formattedItems = items.map((item, idx) => {
        const meta = [item.flavour, item.diet, item.weight]
          .filter((v) => v && v.trim())
          .join(' · ');
        const displayName = meta ? `${item.title.trim()} (${meta})` : item.title.trim();
        return {
          id: `custom-${Date.now().toString(36)}-${idx + 1}`,
          name: displayName,
          title: displayName,
          option: [item.flavour, item.diet].filter(Boolean).join(' · '),
          weight: item.weight.trim(),
          quantity: Math.max(1, Number(item.quantity || 1)),
          price_in_cents: Math.max(0, Math.round(Number(item.price_qar || 0) * 100)),
        };
      });

      const designNotes = items
        .map((item, idx) =>
          item.details.trim()
            ? `Item #${idx + 1} (${item.title.trim()}): ${item.details.trim()}`
            : '',
        )
        .filter(Boolean)
        .join(' | ');

      const combinedNote = [customer.note.trim(), designNotes].filter(Boolean).join(' — ');
      const deliveryCents = Math.max(0, Math.round(Number(deliveryQar || 0) * 100));

      const order = await createAdminCustomOrder({
        customer: {
          name: customer.name.trim(),
          email: customer.email.trim(),
          phone: customer.phone.trim(),
          address: customer.address.trim(),
          city: customer.city.trim() || 'Doha',
          zone: customer.zone.trim(),
          preferredDate: customer.preferredDate,
          eggPreference: items[0]?.diet || '100% Eggless',
          note: combinedNote,
        },
        items: formattedItems,
        deliveryChargesInCents: deliveryCents,
      });

      const emailRes = await sendCustomerInvoiceEmail(order);
      setCreatedOrder(order);
      setEmailStatus(
        emailRes.sent
          ? `Order ${order.ref} created and invoice emailed to ${order.customer.email}!`
          : `Order ${order.ref} saved, but email failed (${emailRes.reason || 'unknown error'}). Share the printable invoice link below.`,
      );
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err?.message || 'Unable to create custom order.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateAnother = () => {
    setCustomer(INITIAL_CUSTOMER);
    setItems([emptyItem()]);
    setDeliveryQar('25');
    setCreatedOrder(null);
    setEmailStatus('');
    setError('');
  };

  if (createdOrder) {
    const printableUrl = `/success?ref=${encodeURIComponent(createdOrder.ref)}&data=${encodeOrderPayload(
      createdOrder,
    )}&print=1`;

    return (
      <div>
        <div className="admin-page-head">
          <div>
            <Link to="/admin/orders" className="admin-link">
              <ArrowLeft size={14} /> Back to Orders
            </Link>
            <h1>Invoice Sent · {createdOrder.ref}</h1>
          </div>
        </div>

        <div className="cod-alert">{emailStatus}</div>

        <div className="cod-card" style={{ maxWidth: 680 }}>
          <h2>{createdOrder.customer?.name}</h2>
          <p className="cod-muted">
            {createdOrder.customer?.email} · {createdOrder.customer?.phone}
          </p>
          <ul className="cod-items-list">
            {(createdOrder.items || []).map((item, idx) => (
              <li key={`${item.id}-${idx}`}>
                <span>
                  {item.name} × {item.quantity}
                </span>
                <strong>{item.price_formatted}</strong>
              </li>
            ))}
          </ul>
          <div className="cod-totals">
            <div>
              <span>Subtotal</span>
              <strong>{createdOrder.subtotal_formatted}</strong>
            </div>
            <div>
              <span>Delivery</span>
              <strong>{createdOrder.delivery_charges_formatted}</strong>
            </div>
            <div>
              <span>Total Due</span>
              <strong>{createdOrder.total_formatted}</strong>
            </div>
          </div>

          <div className="aco-success-actions">
            <Link to={printableUrl} target="_blank" className="fb-btn fb-btn--primary">
              <Printer size={15} /> Printable Invoice
            </Link>
            <Link to={`/admin/orders/${createdOrder.ref}`} className="fb-btn fb-btn--ghost">
              View in Orders
            </Link>
            <button type="button" className="fb-btn fb-btn--ghost" onClick={handleCreateAnother}>
              + Create Another Order
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="apf-topbar">
        <div className="apf-topbar__left">
          <Link to="/admin/orders" className="apf-back-btn">
            <ArrowLeft size={14} /> Back
          </Link>
          <h1>Create Custom Cake Order</h1>
        </div>
        <button type="submit" className="apf-publish-btn" disabled={submitting}>
          <Send size={15} /> {submitting ? 'Sending Invoice…' : 'Create Order & Send Invoice'}
        </button>
      </div>

      {error && <div className="cod-alert cod-alert--error">{error}</div>}

      <div className="apf-grid">
        <div className="apf-col">
          {/* Customer Details */}
          <section className="apf-card">
            <h2 className="apf-card__title">Customer Details (from WhatsApp)</h2>
            <div className="apf-row">
              <label className="apf-field">
                <span>Customer Name *</span>
                <input
                  required
                  value={customer.name}
                  onChange={updateCustomer('name')}
                  placeholder="Full name"
                />
              </label>
              <label className="apf-field">
                <span>Customer Email * (for invoice)</span>
                <input
                  required
                  type="email"
                  value={customer.email}
                  onChange={updateCustomer('email')}
                  placeholder="customer@example.com"
                />
              </label>
            </div>

            <div className="apf-row">
              <label className="apf-field">
                <span>Phone / WhatsApp *</span>
                <input
                  required
                  type="tel"
                  value={customer.phone}
                  onChange={updateCustomer('phone')}
                  placeholder="+974 XXXX XXXX"
                />
              </label>
              <label className="apf-field">
                <span>Preferred Delivery Date</span>
                <input
                  type="date"
                  value={customer.preferredDate}
                  onChange={updateCustomer('preferredDate')}
                />
              </label>
            </div>

            <label className="apf-field">
              <span>Delivery Address *</span>
              <input
                required
                value={customer.address}
                onChange={updateCustomer('address')}
                placeholder="Street, building, villa / apartment"
              />
            </label>

            <div className="apf-row">
              <label className="apf-field">
                <span>City</span>
                <input value={customer.city} onChange={updateCustomer('city')} placeholder="Doha" />
              </label>
              <label className="apf-field">
                <span>Zone / Area</span>
                <input
                  value={customer.zone}
                  onChange={updateCustomer('zone')}
                  placeholder="e.g. Lusail, Al Sadd, Pearl"
                />
              </label>
            </div>

            <label className="apf-field">
              <span>General Order Notes</span>
              <textarea
                value={customer.note}
                onChange={updateCustomer('note')}
                placeholder="Delivery time window, card message, special instructions…"
              />
            </label>
          </section>

          {/* Custom Cake Items */}
          <section className="apf-card">
            <div className="apf-card__head">
              <h2 className="apf-card__title">Custom Cake Details ({items.length})</h2>
              <button type="button" className="apf-add-variant-btn" onClick={addItem}>
                <Plus size={14} /> Add Item
              </button>
            </div>

            <div className="apf-variants-list">
              {items.map((item, idx) => (
                <div key={idx} className="apf-variant-box">
                  <div className="apf-variant-box__head">
                    <strong>Item #{idx + 1}</strong>
                    {items.length > 1 && (
                      <button
                        type="button"
                        className="admin-icon-btn"
                        onClick={() => removeItem(idx)}
                        aria-label={`Remove item ${idx + 1}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>

                  <label className="apf-field">
                    <span>Cake Name / Theme *</span>
                    <input
                      required
                      value={item.title}
                      onChange={(e) => updateItem(idx, 'title', e.target.value)}
                      placeholder="e.g. Two-Tier Fairy Garden Birthday Cake"
                    />
                  </label>

                  <div className="apf-row">
                    <label className="apf-field">
                      <span>Weight / Size *</span>
                      <input
                        required
                        value={item.weight}
                        onChange={(e) => updateItem(idx, 'weight', e.target.value)}
                        placeholder='e.g. 2 kg, 8" Celebration, 2-Tier'
                      />
                    </label>
                    <label className="apf-field">
                      <span>Flavour</span>
                      <input
                        value={item.flavour}
                        onChange={(e) => updateItem(idx, 'flavour', e.target.value)}
                        placeholder="e.g. Truffle Chocolate, Rasmalai"
                      />
                    </label>
                  </div>

                  <div className="apf-row">
                    <label className="apf-field">
                      <span>Cake Style (100% Eggless)</span>
                      <select
                        value={item.diet}
                        onChange={(e) => updateItem(idx, 'diet', e.target.value)}
                      >
                        <option value="100% Eggless">100% Eggless</option>
                        <option value="Eggless (Cream Finish)">Eggless (Cream Finish)</option>
                        <option value="Eggless (Fondant Finish)">Eggless (Fondant Finish)</option>
                      </select>
                    </label>
                    <label className="apf-field">
                      <span>Quantity *</span>
                      <input
                        required
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => updateItem(idx, 'quantity', e.target.value)}
                      />
                    </label>
                  </div>

                  <label className="apf-field">
                    <span>Unit Price ({STORE_CONFIG.currency}) *</span>
                    <input
                      required
                      type="number"
                      min="0"
                      step="any"
                      value={item.price_qar}
                      onChange={(e) => updateItem(idx, 'price_qar', e.target.value)}
                      placeholder="e.g. 320"
                    />
                  </label>

                  <label className="apf-field">
                    <span>Design / Inscription Details</span>
                    <input
                      value={item.details}
                      onChange={(e) => updateItem(idx, 'details', e.target.value)}
                      placeholder="Colours, topper, message on cake…"
                    />
                  </label>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column: Delivery & Invoice Summary */}
        <div className="apf-col">
          <section className="apf-card">
            <h2 className="apf-card__title">Delivery &amp; Invoice Summary</h2>
            <div className="admin-presets">
              {DELIVERY_PRESETS.map((preset) => (
                <button
                  type="button"
                  key={preset.label}
                  className={`fb-btn ${
                    Number(deliveryQar) * 100 === preset.cents ? 'fb-btn--dark' : 'fb-btn--ghost'
                  }`}
                  onClick={() => setDeliveryQar(String(preset.cents / 100))}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <label className="apf-field">
              <span>Delivery Fee ({STORE_CONFIG.currency})</span>
              <input
                type="number"
                min="0"
                step="any"
                value={deliveryQar}
                onChange={(e) => setDeliveryQar(e.target.value)}
              />
            </label>

            <div className="cod-totals">
              <div>
                <span>Subtotal</span>
                <strong>{formatMoney(totals.subtotalCents, STORE_CONFIG.currency)}</strong>
              </div>
              <div>
                <span>Delivery</span>
                <strong>{formatDeliveryFee(totals.deliveryCents, STORE_CONFIG.currency)}</strong>
              </div>
              <div>
                <span>Grand Total</span>
                <strong>{formatMoney(totals.totalCents, STORE_CONFIG.currency)}</strong>
              </div>
            </div>
          </section>

          <div className="apf-publish-card">
            <button
              type="submit"
              className="apf-publish-btn apf-publish-btn--full"
              disabled={submitting}
            >
              <Send size={16} />{' '}
              {submitting ? 'Creating & Sending Invoice…' : 'Create Order & Send Invoice'}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
