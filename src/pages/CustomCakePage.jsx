import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { STORE_CONFIG } from '../lib/supabase';
import { assetUrl } from '../utils/assetUrl';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import CartDrawer from '../components/overlays/CartDrawer';
import { EASE, SectionHead } from '../components/common/Reveal';

const FLAVOURS = [
  'Truffle Chocolate',
  'Vanilla Berry',
  'Rasmalai',
  'Red Velvet',
  'Butterscotch Caramel',
  'Kunafa Pistachio',
  'Lotus Biscoff',
  'Something else',
];

const SIZES = [
  { value: 'Bento (4")', note: '2–3 servings' },
  { value: '6" Classic', note: '8–10 servings' },
  { value: '8" Celebration', note: '14–18 servings' },
  { value: '2-Tier Centerpiece', note: '25–35 servings' },
];

const DIET_OPTIONS = ['Cream Finish', 'Fondant Finish'];
const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const INITIAL_FORM = {
  occasion: '',
  size: '',
  flavour: '',
  diet: '',
  date: '',
  vision: '',
  name: '',
  phone: '',
  email: '',
  address: '',
  city: 'Doha',
  zone: '',
  deliveryNote: '',
};

const PROGRESS_FIELDS = [
  { key: 'occasion', label: 'Occasion', check: (f) => f.occasion.trim().length > 0 },
  { key: 'size', label: 'Size', check: (f) => f.size.trim().length > 0 },
  { key: 'flavour', label: 'Flavour', check: (f) => f.flavour.trim().length > 0 },
  { key: 'diet', label: 'Diet', check: (f) => f.diet.trim().length > 0 },
  { key: 'date', label: 'Date', check: (f) => f.date.trim().length > 0 },
  { key: 'vision', label: 'Design', check: (f) => f.vision.trim().length > 0 },
  {
    key: 'contact',
    label: 'Contact',
    check: (f) => f.name.trim().length > 0 && f.phone.trim().length > 0,
  },
];

function pad2(n) {
  return String(n).padStart(2, '0');
}

function toIsoDate(year, month, day) {
  return `${year}-${pad2(month + 1)}-${pad2(day)}`;
}

function formatReadableDate(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-US', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function useCloseOnOutside(ref, open, onClose) {
  useEffect(() => {
    if (!open) return;
    const onPointer = (e) => {
      if (ref.current && !ref.current.contains(e.target)) onClose();
    };
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [ref, open, onClose]);
}

function ThemedFlavourSelect({ value, options, onChange }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  useCloseOnOutside(wrapRef, open, () => setOpen(false));

  return (
    <div className="themed-picker" ref={wrapRef}>
      <button
        type="button"
        className={`themed-picker__trigger ${open ? 'is-open' : ''} ${
          !value ? 'is-placeholder' : ''
        }`}
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        data-testid="custom-flavour-select"
      >
        <span>{value || 'Choose a flavour'}</span>
        <ChevronDown size={16} className="themed-picker__chev" aria-hidden="true" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            className="themed-dropdown"
            role="listbox"
            aria-label="Cake flavour"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.18, ease: EASE }}
          >
            {options.map((opt) => {
              const selected = opt === value;
              return (
                <li key={opt} role="option" aria-selected={selected}>
                  <button
                    type="button"
                    className={`themed-dropdown__item ${selected ? 'is-selected' : ''}`}
                    onClick={() => {
                      onChange(opt);
                      setOpen(false);
                    }}
                  >
                    <span>{opt}</span>
                    {selected && <Check size={14} aria-hidden="true" />}
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

function ThemedDatePicker({ value, onChange }) {
  const today = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);

  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const wrapRef = useRef(null);
  useCloseOnOutside(wrapRef, open, () => setOpen(false));

  const todayIso = toIsoDate(today.getFullYear(), today.getMonth(), today.getDate());

  const cells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const list = [];
    for (let i = 0; i < firstDay; i += 1) list.push(null);
    for (let d = 1; d <= daysInMonth; d += 1) list.push(d);
    return list;
  }, [viewYear, viewMonth]);

  const canGoPrev =
    viewYear > today.getFullYear() ||
    (viewYear === today.getFullYear() && viewMonth > today.getMonth());

  const shiftMonth = (delta) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  return (
    <div className="themed-picker" ref={wrapRef}>
      <button
        type="button"
        className={`themed-picker__trigger ${open ? 'is-open' : ''} ${
          !value ? 'is-placeholder' : ''
        }`}
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="dialog"
        aria-expanded={open}
        data-testid="custom-date-input"
      >
        <span>{value ? formatReadableDate(value) : 'Choose a preferred date'}</span>
        <Calendar size={16} className="themed-picker__cal-icon" aria-hidden="true" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="themed-calendar"
            role="dialog"
            aria-label="Choose preferred date"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.18, ease: EASE }}
          >
            <div className="themed-calendar__head">
              <button
                type="button"
                className="themed-calendar__nav"
                onClick={() => shiftMonth(-1)}
                disabled={!canGoPrev}
                aria-label="Previous month"
              >
                <ChevronLeft size={16} />
              </button>
              <strong>
                {MONTHS[viewMonth]} {viewYear}
              </strong>
              <button
                type="button"
                className="themed-calendar__nav"
                onClick={() => shiftMonth(1)}
                aria-label="Next month"
              >
                <ChevronRight size={16} />
              </button>
            </div>

            <div className="themed-calendar__weekdays">
              {WEEKDAYS.map((wd) => (
                <span key={wd}>{wd}</span>
              ))}
            </div>

            <div className="themed-calendar__grid">
              {cells.map((day, idx) => {
                if (!day) return <span key={`empty-${idx}`} />;
                const iso = toIsoDate(viewYear, viewMonth, day);
                const cellDate = new Date(viewYear, viewMonth, day);
                const isPast = cellDate < today;
                const isSelected = iso === value;
                const isToday = iso === todayIso;
                return (
                  <button
                    key={iso}
                    type="button"
                    disabled={isPast}
                    className={`themed-calendar__day ${isSelected ? 'is-selected' : ''} ${
                      isToday ? 'is-today' : ''
                    }`}
                    onClick={() => {
                      onChange(iso);
                      setOpen(false);
                    }}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const CUSTOM_WHATSAPP_NUMBER = STORE_CONFIG.whatsappNumber;

function buildCustomCakeWhatsAppUrl(form) {
  const addressParts = [
    form.address.trim(),
    form.zone.trim() ? `Zone / Area: ${form.zone.trim()}` : '',
    form.city.trim() || 'Doha',
  ]
    .filter(Boolean)
    .join(', ');

  const lines = [
    'Hi Sugar Petals Confectioneries! Here is my customized eggless cake request:',
    '',
    `Occasion / Theme: ${form.occasion}`,
    `Size: ${form.size}`,
    `Flavour: ${form.flavour}`,
    `Cake Style: ${form.diet} (100% Eggless)`,
    `Preferred Date: ${formatReadableDate(form.date)}`,
    `Design Vision: ${form.vision}`,
    '',
    `Name: ${form.name}`,
    `Phone: ${form.phone}`,
    form.email.trim() ? `Email: ${form.email.trim()}` : '',
    `Delivery Address: ${addressParts}`,
    form.deliveryNote.trim() ? `Delivery Note: ${form.deliveryNote.trim()}` : '',
  ].filter((line, idx, arr) => line !== '' || (idx > 0 && arr[idx - 1] !== ''));

  const query = `text=${encodeURIComponent(lines.join('\n'))}`;
  return CUSTOM_WHATSAPP_NUMBER
    ? `https://wa.me/${CUSTOM_WHATSAPP_NUMBER}?${query}`
    : `https://wa.me/?${query}`;
}

export default function CustomCakePage() {
  const navigate = useNavigate();
  const { items: cart, totalItems, updateQty } = useCart();

  const [form, setForm] = useState(INITIAL_FORM);
  const [step, setStep] = useState('details'); // 'details' | 'address' | 'sent'
  const [whatsappUrl, setWhatsappUrl] = useState('');
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const submitted = step === 'sent';

  const progress = useMemo(() => {
    const items = PROGRESS_FIELDS.map((field) => ({
      ...field,
      done: field.check(form),
    }));
    const completed = items.filter((item) => item.done).length;
    const percent = Math.round((completed / items.length) * 100);
    return { items, completed, total: items.length, percent };
  }, [form]);

  const canSubmit = Boolean(form.size && form.flavour && form.diet && form.date);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleNavigate = (sectionId) => {
    setMenuOpen(false);
    navigate('/');
    setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }, 120);
  };

  const handleDetailsSubmit = (e) => {
    e.preventDefault();
    if (!canSubmit) return;
    setStep('address');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddressSubmit = (e) => {
    e.preventDefault();
    const url = buildCustomCakeWhatsAppUrl(form);
    setWhatsappUrl(url);
    setStep('sent');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    window.location.href = url;
  };

  const handleReset = () => {
    setForm(INITIAL_FORM);
    setWhatsappUrl('');
    setStep('details');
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

      <main className="custom-page section">
        <div className="custom-page__header">
          <SectionHead
            lines={[
              <>
                Design your <i>custom cake.</i>
              </>,
            ]}
          />
        </div>

        {/* Live Progress Bar */}
        <div
          className="custom-progress"
          role="region"
          aria-label="Custom cake form progress"
          data-testid="custom-cake-progress"
        >
          <div className="custom-progress__top">
            <span className="custom-progress__status">
              {submitted
                ? 'Cake brief ready'
                : `${progress.completed} of ${progress.total} details filled`}
            </span>
            <strong className="custom-progress__pct">
              {submitted ? 100 : progress.percent}%
            </strong>
          </div>

          <div
            className="custom-progress__track"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={submitted ? 100 : progress.percent}
          >
            <motion.div
              className="custom-progress__fill"
              initial={{ width: 0 }}
              animate={{ width: `${submitted ? 100 : progress.percent}%` }}
              transition={{ duration: 0.4, ease: EASE }}
            />
          </div>

          <ul className="custom-progress__steps">
            {progress.items.map((item) => {
              const isDone = submitted || item.done;
              return (
                <li
                  key={item.key}
                  className={`custom-progress__chip ${isDone ? 'is-done' : ''}`}
                >
                  <span className="custom-progress__dot" aria-hidden="true">
                    {isDone && <Check size={11} strokeWidth={3} />}
                  </span>
                  {item.label}
                </li>
              );
            })}
          </ul>
        </div>

        {step === 'sent' ? (
          <motion.div
            className="custom-success"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
            data-testid="custom-cake-success"
          >
            <span className="custom-success__icon" aria-hidden="true">
              <Sparkles size={22} />
            </span>
            <h2>
              Opening <i>WhatsApp…</i>
            </h2>
            <p>
              Thank you, <strong>{form.name}</strong>. Your <strong>{form.occasion}</strong> brief (
              {form.size} · {form.flavour} · {form.diet}, 100% Eggless) for{' '}
              <strong>{formatReadableDate(form.date)}</strong> and delivery address are ready to
              send{STORE_CONFIG.phoneDisplay ? <> to <strong>{STORE_CONFIG.phoneDisplay}</strong></> : ' on WhatsApp'}.
            </p>
            <div className="custom-success__actions">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="fb-btn fb-btn--primary"
              >
                Open WhatsApp
                <span className="fb-btn__icon">
                  <ArrowUpRight size={15} />
                </span>
              </a>
              <button type="button" className="fb-btn fb-btn--ghost" onClick={handleReset}>
                Design another cake
              </button>
              <Link to="/shop" className="fb-btn fb-btn--ghost">
                Browse the menu
              </Link>
            </div>
          </motion.div>
        ) : step === 'address' ? (
          <motion.div
            className="custom-builder"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: EASE }}
          >
            <form className="custom-form" onSubmit={handleAddressSubmit}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="apf-back-btn"
                  onClick={() => setStep('details')}
                >
                  <ArrowLeft size={14} /> Edit cake details
                </button>
                <span className="fb-eyebrow" style={{ margin: 0 }}>
                  <MapPin size={13} /> Final Step · Delivery Address
                </span>
              </div>

              <label className="custom-field">
                <span>Delivery address *</span>
                <input
                  required
                  value={form.address}
                  onChange={(e) => updateField('address', e.target.value)}
                  placeholder="Building, street, villa / apartment number"
                  data-testid="custom-address-input"
                />
              </label>

              <div className="custom-form__row">
                <label className="custom-field">
                  <span>City *</span>
                  <input
                    required
                    value={form.city}
                    onChange={(e) => updateField('city', e.target.value)}
                    placeholder="Doha"
                    data-testid="custom-city-input"
                  />
                </label>

                <label className="custom-field">
                  <span>Zone / Area *</span>
                  <input
                    required
                    value={form.zone}
                    onChange={(e) => updateField('zone', e.target.value)}
                    placeholder="e.g. Lusail, Al Sadd, The Pearl"
                    data-testid="custom-zone-input"
                  />
                </label>
              </div>

              <label className="custom-field">
                <span>Email address (for receiving your invoice)</span>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  placeholder="you@example.com"
                  data-testid="custom-email-input"
                />
              </label>

              <label className="custom-field">
                <span>Delivery instructions (optional)</span>
                <textarea
                  rows={3}
                  value={form.deliveryNote}
                  onChange={(e) => updateField('deliveryNote', e.target.value)}
                  placeholder="Preferred time window, gate code, landmark…"
                  data-testid="custom-delivery-note-input"
                />
              </label>

              <button
                type="submit"
                className="fb-btn fb-btn--primary custom-form__submit"
                data-testid="custom-whatsapp-send-button"
              >
                Send details to WhatsApp
                <span className="fb-btn__icon">
                  <ArrowUpRight size={15} />
                </span>
              </button>
            </form>

            <aside className="custom-summary">
              <div className="custom-summary__media">
                <img
                  src={assetUrl('/images/hero/sugar-petals-hero.jpg')}
                  alt="Custom handcrafted eggless celebration cake"
                />
              </div>
              <div className="custom-summary__body">
                <span className="fb-eyebrow">✦ Live Cake Brief</span>
                <h3>Your bespoke summary</h3>
                <dl className="custom-summary__list">
                  <div>
                    <dt>Occasion</dt>
                    <dd>{form.occasion}</dd>
                  </div>
                  <div>
                    <dt>Size</dt>
                    <dd>{form.size}</dd>
                  </div>
                  <div>
                    <dt>Flavour</dt>
                    <dd>{form.flavour}</dd>
                  </div>
                  <div>
                    <dt>Style</dt>
                    <dd>{form.diet} (Eggless)</dd>
                  </div>
                  <div>
                    <dt>Date</dt>
                    <dd>{formatReadableDate(form.date)}</dd>
                  </div>
                  <div>
                    <dt>Address</dt>
                    <dd>
                      {[form.address, form.zone, form.city].filter(Boolean).join(', ') || 'Enter address'}
                    </dd>
                  </div>
                </dl>
              </div>
            </aside>
          </motion.div>
        ) : (
          <div className="custom-builder">
            <form className="custom-form" onSubmit={handleDetailsSubmit}>
              <div className="custom-form__group">
                <label className="custom-field">
                  <span>01 · Occasion &amp; theme</span>
                  <input
                    required
                    value={form.occasion}
                    onChange={(e) => updateField('occasion', e.target.value)}
                    placeholder="Birthday, bridal shower, milestone, corporate…"
                    data-testid="custom-occasion-input"
                  />
                </label>
              </div>

              <div className="custom-form__group">
                <span className="custom-field__label">02 · Cake size</span>
                <div className="custom-pill-grid" role="radiogroup" aria-label="Cake size">
                  {SIZES.map((s) => {
                    const active = form.size === s.value;
                    return (
                      <button
                        key={s.value}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        className={`custom-choice ${active ? 'is-selected' : ''}`}
                        onClick={() => updateField('size', s.value)}
                      >
                        <strong>{s.value}</strong>
                        <small>{s.note}</small>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="custom-form__row">
                <div className="custom-field">
                  <span>03 · Flavour</span>
                  <ThemedFlavourSelect
                    value={form.flavour}
                    options={FLAVOURS}
                    onChange={(val) => updateField('flavour', val)}
                  />
                </div>

                <div className="custom-field">
                  <span>04 · Cake style (100% Eggless)</span>
                  <div className="custom-diet-row" role="radiogroup" aria-label="Cake style">
                    {DIET_OPTIONS.map((opt) => {
                      const active = form.diet === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          className={`custom-choice custom-choice--compact ${
                            active ? 'is-selected' : ''
                          }`}
                          onClick={() => updateField('diet', opt)}
                        >
                          <strong>{opt}</strong>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="custom-form__group">
                <div className="custom-field">
                  <span>05 · Preferred date</span>
                  <ThemedDatePicker
                    value={form.date}
                    onChange={(val) => updateField('date', val)}
                  />
                </div>
              </div>

              <div className="custom-form__group">
                <label className="custom-field">
                  <span>06 · Design vision &amp; message on cake</span>
                  <textarea
                    required
                    rows={4}
                    value={form.vision}
                    onChange={(e) => updateField('vision', e.target.value)}
                    placeholder="Colours, characters, florals, toppers, inscription on the cake…"
                    data-testid="custom-details-input"
                  />
                </label>
              </div>

              <div className="custom-form__row">
                <label className="custom-field">
                  <span>07 · Your name</span>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => updateField('name', e.target.value)}
                    placeholder="Full name"
                    data-testid="custom-name-input"
                  />
                </label>

                <label className="custom-field">
                  <span>Phone / WhatsApp</span>
                  <input
                    required
                    type="tel"
                    value={form.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    placeholder="+974 XXXX XXXX"
                    data-testid="custom-phone-input"
                  />
                </label>
              </div>

              <button
                type="submit"
                className="fb-btn fb-btn--primary custom-form__submit"
                disabled={!canSubmit}
                data-testid="custom-submit-button"
              >
                Send my cake idea
                <span className="fb-btn__icon">
                  <ArrowUpRight size={15} />
                </span>
              </button>
              {!canSubmit && (
                <p className="custom-form__hint">
                  Choose a size, flavour, cake style, and date to complete your request.
                </p>
              )}
            </form>

            <aside className="custom-summary">
              <div className="custom-summary__media">
                <img
                  src={assetUrl('/images/hero/sugar-petals-hero.jpg')}
                  alt="Custom handcrafted eggless celebration cake"
                />
              </div>
              <div className="custom-summary__body">
                <span className="fb-eyebrow">✦ Live Cake Brief</span>
                <h3>Your bespoke summary</h3>
                <dl className="custom-summary__list">
                  <div>
                    <dt>Occasion</dt>
                    <dd>{form.occasion || 'Not set yet'}</dd>
                  </div>
                  <div>
                    <dt>Size</dt>
                    <dd>{form.size || 'Not selected'}</dd>
                  </div>
                  <div>
                    <dt>Flavour</dt>
                    <dd>{form.flavour || 'Not selected'}</dd>
                  </div>
                  <div>
                    <dt>Style</dt>
                    <dd>{form.diet ? `${form.diet} (Eggless)` : 'Not selected'}</dd>
                  </div>
                  <div>
                    <dt>Date</dt>
                    <dd>{form.date ? formatReadableDate(form.date) : 'Not chosen'}</dd>
                  </div>
                </dl>
              </div>
            </aside>
          </div>
        )}
      </main>

      <Footer />

      <CartDrawer
        isOpen={cartOpen}
        items={cart}
        totalItems={totalItems}
        onClose={() => setCartOpen(false)}
        onUpdateQty={updateQty}
        onCheckout={() => {
          setCartOpen(false);
          navigate('/checkout');
        }}
        onExploreMenu={() => {
          setCartOpen(false);
          navigate('/shop');
        }}
      />
    </div>
  );
}
