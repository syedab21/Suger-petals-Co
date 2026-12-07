import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useProducts } from '../contexts/ProductContext';
import { useCategories } from '../contexts/CategoryContext';
import { useCart } from '../hooks/useCart';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import MenuSection from '../components/sections/MenuSection';
import CartDrawer from '../components/overlays/CartDrawer';
import ToastNotice from '../components/common/ToastNotice';

export default function ShopPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { products } = useProducts();
  const { categories } = useCategories();
  const { items: cart, totalItems, addItem, updateQty } = useCart();

  const [filter, setFilter] = useState(params.get('category') || 'Cakes');
  const [query, setQuery] = useState(params.get('q') || '');
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const noticeTimer = useRef(null);

  useEffect(() => () => clearTimeout(noticeTimer.current), []);

  const showNotice = (msg, ms = 3200) => {
    clearTimeout(noticeTimer.current);
    setNotice(msg);
    noticeTimer.current = setTimeout(() => setNotice(''), ms);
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
    showNotice(`${product.title || product.name} added to your tray`);
  };

  const handleNavigate = (sectionId) => {
    setMenuOpen(false);
    navigate('/');
    setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }, 120);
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

      <main>
        <MenuSection
          categories={categoryNames}
          filter={filter}
          query={query}
          products={shownProducts}
          onFilterChange={setFilter}
          onQueryChange={setQuery}
          onAddProduct={handleAddToCart}
        />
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
        onExploreMenu={() => setCartOpen(false)}
      />
    </div>
  );
}
