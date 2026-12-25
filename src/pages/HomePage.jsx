import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLenis } from '../hooks/useLenis';
import { scrollToId } from '../utils/scrollToId';
import { useProducts } from '../contexts/ProductContext';
import { useCategories } from '../contexts/CategoryContext';
import { useCart } from '../hooks/useCart';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import HeroSection from '../components/sections/HeroSection';
import MarqueeSection from '../components/sections/MarqueeSection';
import StorySection from '../components/sections/StorySection';
import SpotlightBand from '../components/common/SpotlightBand';
import MenuSection from '../components/sections/MenuSection';
import CustomOrderSection from '../components/sections/CustomOrderSection';
import WhySection from '../components/sections/WhySection';
import NotesSection from '../components/sections/NotesSection';
import CartDrawer from '../components/overlays/CartDrawer';
import ToastNotice from '../components/common/ToastNotice';

export default function HomePage() {
  useLenis();
  const navigate = useNavigate();
  const { products } = useProducts();
  const { categories } = useCategories();
  const { items: cart, totalItems, addItem, updateQty } = useCart();

  const [filter, setFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [cartOpen, setCartOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const noticeTimer = useRef(null);

  useEffect(() => () => clearTimeout(noticeTimer.current), []);

  const showNotice = (message, duration = 2300) => {
    clearTimeout(noticeTimer.current);
    setNotice(message);
    noticeTimer.current = setTimeout(() => setNotice(''), duration);
  };

  const categoryNames = useMemo(
    () => ['All', ...categories.map((c) => c.name)],
    [categories],
  );

  const shownProducts = useMemo(
    () =>
      products.filter((p) => {
        const matchCategory =
          filter === 'All' ||
          p.category?.toLowerCase() === filter.toLowerCase() ||
          p.category_slug?.toLowerCase() === filter.toLowerCase();
        const matchQuery = (p.name || p.title || '')
          .toLowerCase()
          .includes(query.toLowerCase());
        return matchCategory && matchQuery;
      }),
    [products, filter, query],
  );

  const handleAddToCart = (product) => {
    addItem(product);
    showNotice(`${product.title || product.name} added to your tray`, 3200);
  };

  const handleNavigate = (id) => {
    scrollToId(id);
    setMenuOpen(false);
  };

  return (
    <div className="site-shell">
      <Navbar
        totalItems={totalItems}
        menuOpen={menuOpen}
        onToggleMenu={() => setMenuOpen((open) => !open)}
        onOpenCart={() => setCartOpen(true)}
        onNavigate={handleNavigate}
      />

      <main>
        <HeroSection
          onShopClick={() => handleNavigate('menu')}
          onCustomClick={() => navigate('/custom-cakes')}
        />
        <MarqueeSection />
        <StorySection onCustomClick={() => navigate('/custom-cakes')} />
        <SpotlightBand
          imageSrc="/images/brand/spotlight-spread.jpg"
          alt="Sugar Petals Confectioneries eggless cakes, cupcakes, tea loaves, and cake pops spread"
          tag="100% Eggless · One Sweet Stop"
        />
        <MenuSection
          categories={categoryNames}
          filter={filter}
          query={query}
          products={shownProducts}
          onFilterChange={setFilter}
          onQueryChange={setQuery}
          onAddProduct={handleAddToCart}
        />
        <CustomOrderSection onCustomClick={() => navigate('/custom-cakes')} />
        <WhySection />
        <NotesSection />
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
          handleNavigate('menu');
        }}
      />
    </div>
  );
}
