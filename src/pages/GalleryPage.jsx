import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../hooks/useCart';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import GallerySection from '../components/sections/GallerySection';
import CartDrawer from '../components/overlays/CartDrawer';

export default function GalleryPage() {
  const navigate = useNavigate();
  const { items: cart, totalItems, updateQty } = useCart();
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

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
        <GallerySection />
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
