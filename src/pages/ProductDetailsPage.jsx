import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Minus, Plus, ShoppingBag } from 'lucide-react';
import { useProducts } from '../contexts/ProductContext';
import { useCart } from '../hooks/useCart';
import { formatMoney } from '../lib/orderUtils';
import { STORE_CONFIG } from '../lib/supabase';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import ProductArt from '../components/common/ProductArt';
import CartDrawer from '../components/overlays/CartDrawer';
import ToastNotice from '../components/common/ToastNotice';
import { assetUrl } from '../utils/assetUrl';

const DEFAULT_OPTIONS = ['Eggless (Cream Finish)', 'Eggless (Fondant Finish)'];
const WEIGHT_PRESETS = ['0.5 kg', '1 kg', '1.5 kg', '2 kg', '3 kg', 'Custom'];

export default function ProductDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { products } = useProducts();
  const { items: cart, totalItems, addItem, updateQty } = useCart();

  const product = products.find(
    (p) => p.id === id || encodeURIComponent(p.id) === id,
  );

  const variantRecords =
    product?.variants?.length > 0
      ? product.variants.map((v) =>
          typeof v === 'string'
            ? { title: v }
            : {
                title: v.title || v.name || 'Standard',
                price_in_cents: v.price_in_cents ?? null,
                sale_price_in_cents: v.sale_price_in_cents ?? null,
                inventory_quantity: v.inventory_quantity ?? v.stock ?? null,
                image: v.image || '',
              },
        )
      : DEFAULT_OPTIONS.map((t) => ({ title: t }));

  const [selectedOption, setSelectedOption] = useState(variantRecords[0].title);
  const [selectedWeight, setSelectedWeight] = useState('1 kg');
  const [customWeight, setCustomWeight] = useState('');
  const [occasion, setOccasion] = useState('');
  const [customName, setCustomName] = useState('');
  const [selectedImage, setSelectedImage] = useState(product?.image || '');
  const [qty, setQty] = useState(1);
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const noticeTimer = useRef(null);

  const activeVariant =
    variantRecords.find((v) => v.title === selectedOption) || variantRecords[0];

  useEffect(() => {
    window.scrollTo(0, 0);
    if (product) {
      setSelectedImage(product.image || '');
      const firstTitle =
        product.variants?.length > 0
          ? typeof product.variants[0] === 'string'
            ? product.variants[0]
            : product.variants[0].title || product.variants[0].name || 'Standard'
          : DEFAULT_OPTIONS[0];
      setSelectedOption(firstTitle);
      setSelectedWeight('1 kg');
      setCustomWeight('');
      setOccasion('');
      setCustomName('');
      setQty(1);
    }
  }, [product?.id]);

  useEffect(() => {
    if (activeVariant?.image) {
      setSelectedImage(activeVariant.image);
    } else if (product?.image) {
      setSelectedImage(product.image);
    }
  }, [activeVariant?.image, product?.image]);

  useEffect(() => () => clearTimeout(noticeTimer.current), []);

  const showNotice = (msg, ms = 3200) => {
    clearTimeout(noticeTimer.current);
    setNotice(msg);
    noticeTimer.current = setTimeout(() => setNotice(''), ms);
  };

  const handleNavigate = (sectionId) => {
    setMenuOpen(false);
    navigate('/');
    setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }, 120);
  };

  const resolvedWeight =
    selectedWeight === 'Custom' ? customWeight.trim() : selectedWeight;

  const handleAdd = () => {
    if (!product) return;
    if (selectedWeight === 'Custom' && !customWeight.trim()) {
      showNotice('Please enter your preferred weight first');
      return;
    }
    addItem(
      {
        ...product,
        price_in_cents: 0,
        sale_price_in_cents: null,
        image: activeVariant?.image || product.image,
      },
      qty,
      selectedOption,
      resolvedWeight,
      { occasion: occasion.trim(), customName: customName.trim() },
    );
    showNotice(`${product.title} (${selectedOption} · ${resolvedWeight}) ×${qty} added to your tray`);
  };

  const handleBuyNow = () => {
    if (!product) return;
    if (selectedWeight === 'Custom' && !customWeight.trim()) {
      showNotice('Please enter your preferred weight first');
      return;
    }
    addItem(
      {
        ...product,
        price_in_cents: 0,
        sale_price_in_cents: null,
        image: activeVariant?.image || product.image,
      },
      qty,
      selectedOption,
      resolvedWeight,
      { occasion: occasion.trim(), customName: customName.trim() },
    );
    navigate('/checkout');
  };

  const gallery = product
    ? [...new Set([product.image, ...(product.images || []), ...variantRecords.map((v) => v.image)].filter(Boolean))]
    : [];

  const displayPrice = formatMoney(0, product?.currency || STORE_CONFIG.currency);

  return (
    <div className="site-shell">
      <Navbar
        totalItems={totalItems}
        menuOpen={menuOpen}
        onToggleMenu={() => setMenuOpen((o) => !o)}
        onOpenCart={() => setCartOpen(true)}
        onNavigate={handleNavigate}
      />

      <main className="pdp-page">
        <div className="pdp-container">
          <Link to="/shop" className="pdp-back">
            <ArrowLeft size={16} /> Back to the shop
          </Link>

          {!product ? (
            <div className="cod-card" style={{ textAlign: 'center', marginTop: 24 }}>
              <h1>Treat not found</h1>
              <p className="cod-muted">This item may have been updated or removed.</p>
              <Link to="/" className="fb-btn fb-btn--dark">
                Browse the menu
              </Link>
            </div>
          ) : (
            <div className="pdp-grid">
              {/* Left: Large Rounded Product Media */}
              <div className="pdp-media">
                <div className="pdp-main-frame">
                  {selectedImage ? (
                    <img src={assetUrl(selectedImage)} alt={product.title} />
                  ) : (
                    <ProductArt type={product.type} />
                  )}
                </div>

                {gallery.length > 1 && (
                  <div className="pdp-thumbs">
                    {gallery.map((src) => (
                      <button
                        key={src}
                        type="button"
                        className={`pdp-thumb ${selectedImage === src ? 'is-active' : ''}`}
                        onClick={() => setSelectedImage(src)}
                      >
                        <img src={assetUrl(src)} alt={product.title} />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Right: Editorial Details & Actions */}
              <div className="pdp-details">
                <span className="pdp-category">{product.category}</span>
                <h1 className="pdp-title">{product.title}</h1>
                <div className="pdp-price">{displayPrice}</div>

                {product.description && (
                  <p className="pdp-desc">{product.description}</p>
                )}

                <div className="pdp-option-block">
                  <div className="pdp-option-label">
                    OPTION: <strong>{selectedOption.toUpperCase()}</strong>
                  </div>
                  <div className="pdp-option-list">
                    {variantRecords.map((v) => (
                      <button
                        key={v.title}
                        type="button"
                        className={`pdp-option-pill ${selectedOption === v.title ? 'is-selected' : ''}`}
                        onClick={() => setSelectedOption(v.title)}
                      >
                        {v.title}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pdp-option-block">
                  <div className="pdp-option-label">
                    WEIGHT: <strong>{(resolvedWeight || 'ENTER WEIGHT').toUpperCase()}</strong>
                  </div>
                  <div className="pdp-option-list" role="radiogroup" aria-label="Product weight">
                    {WEIGHT_PRESETS.map((w) => (
                      <button
                        key={w}
                        type="button"
                        role="radio"
                        aria-checked={selectedWeight === w}
                        className={`pdp-option-pill ${selectedWeight === w ? 'is-selected' : ''}`}
                        onClick={() => setSelectedWeight(w)}
                        data-testid={`weight-option-${w.replace(/\s+/g, '-')}`}
                      >
                        {w}
                      </button>
                    ))}
                  </div>
                  {selectedWeight === 'Custom' && (
                    <input
                      className="pdp-weight-input"
                      value={customWeight}
                      onChange={(e) => setCustomWeight(e.target.value)}
                      placeholder="Enter weight or quantity (e.g. 2.5 kg, Box of 12)"
                      aria-label="Custom weight"
                      data-testid="custom-weight-input"
                    />
                  )}
                </div>

                <div className="pdp-custom-fields">
                  <label className="pdp-option-block">
                    <span className="pdp-option-label">OCCASION</span>
                    <input
                      className="pdp-weight-input"
                      value={occasion}
                      onChange={(e) => setOccasion(e.target.value)}
                      placeholder="e.g. Birthday, Anniversary, Bridal"
                      data-testid="product-occasion-input"
                    />
                  </label>

                  <label className="pdp-option-block">
                    <span className="pdp-option-label">CUSTOM NAME ON CAKE</span>
                    <input
                      className="pdp-weight-input"
                      value={customName}
                      onChange={(e) => setCustomName(e.target.value)}
                      placeholder="e.g. HABIBA, Happy Birthday Ali"
                      data-testid="product-custom-name-input"
                    />
                  </label>
                </div>

                <hr className="pdp-divider" />

                <div className="pdp-qty-row">
                  <div className="pdp-stepper">
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                    >
                      <Minus size={15} />
                    </button>
                    <span>{qty}</span>
                    <button
                      type="button"
                      onClick={() => setQty((q) => q + 1)}
                      aria-label="Increase quantity"
                    >
                      <Plus size={15} />
                    </button>
                  </div>
                </div>

                <div className="pdp-actions">
                  <button
                    type="button"
                    className="fb-btn fb-btn--ghost pdp-action-btn"
                    onClick={handleAdd}
                  >
                    <ShoppingBag size={16} /> Add to Tray
                  </button>
                  <button
                    type="button"
                    className="fb-btn fb-btn--dark pdp-action-btn"
                    onClick={handleBuyNow}
                  >
                    Buy Now
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />

      <ToastNotice notice={notice} onOpenCart={() => setCartOpen(true)} />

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
          navigate('/');
        }}
      />
    </div>
  );
}
