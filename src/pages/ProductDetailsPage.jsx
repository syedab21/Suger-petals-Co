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

const DEFAULT_OPTIONS = ['Eggless', 'Egg'];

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

  const effectivePriceCents =
    activeVariant?.sale_price_in_cents ??
    activeVariant?.price_in_cents ??
    product?.sale_price_in_cents ??
    product?.price_in_cents ??
    0;

  const handleAdd = () => {
    if (!product) return;
    addItem(
      {
        ...product,
        price_in_cents: effectivePriceCents,
        sale_price_in_cents: null,
        image: activeVariant?.image || product.image,
      },
      qty,
      selectedOption,
    );
    showNotice(`${product.title} (${selectedOption}) ×${qty} added to your tray`);
  };

  const handleBuyNow = () => {
    if (!product) return;
    addItem(
      {
        ...product,
        price_in_cents: effectivePriceCents,
        sale_price_in_cents: null,
        image: activeVariant?.image || product.image,
      },
      qty,
      selectedOption,
    );
    navigate('/checkout');
  };

  const gallery = product
    ? [...new Set([product.image, ...(product.images || []), ...variantRecords.map((v) => v.image)].filter(Boolean))]
    : [];

  const stock = activeVariant?.inventory_quantity ?? product?.inventory_quantity ?? 10;
  const inStock = !product?.manage_inventory || stock > 0;
  const displayPrice = formatMoney(
    effectivePriceCents,
    product?.currency || STORE_CONFIG.currency,
  );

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
                    <img src={selectedImage} alt={product.title} />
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
                        <img src={src} alt={product.title} />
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
                    OPTION: <strong>{selectedOption.toUpperCase()}</strong>{' '}
                    <span>({displayPrice})</span>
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

                <div className="pdp-stock">
                  <span>Availability :</span>
                  <strong className="pdp-stock__status">
                    <span className="pdp-stock__dot" /> {inStock ? 'In Stock' : 'Made to Order'}
                  </strong>
                  {inStock && stock <= 5 && (
                    <span className="pdp-stock__low">(Only {stock} left!)</span>
                  )}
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
