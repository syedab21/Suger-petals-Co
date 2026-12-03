import { NavLink } from 'react-router-dom';
import { Search, ShoppingBag, X } from 'lucide-react';
import { logoUrl } from '../../data/media';

export default function Navbar({ totalItems, menuOpen, onToggleMenu, onOpenCart, onNavigate }) {
  return (
    <>
      <div className="top-note">
        ORDERS FOR ALL OCCASIONS <span>·</span> EGG &amp; EGGLESS <span>·</span> FRESHLY BAKED
      </div>
      <nav className="nav">
        <button className="brand" onClick={() => onNavigate('home')} data-testid="brand-home-link">
          <img className="brand-logo" src={logoUrl} alt="Delicious Delight logo" />
          <span>
            Delicious
            <br />
            <em>Delight</em>
          </span>
        </button>

        <div className={`nav-links ${menuOpen ? 'is-open' : ''}`}>
          <NavLink
            to="/shop"
            className={({ isActive }) => `nav-route-link ${isActive ? 'is-active' : ''}`}
            onClick={() => menuOpen && onToggleMenu()}
            data-testid="nav-shop-link"
          >
            Shop
          </NavLink>
          <button onClick={() => onNavigate('menu')} data-testid="nav-menu-link">The menu</button>
          <button onClick={() => onNavigate('story')} data-testid="nav-story-link">Our story</button>
          <button onClick={() => onNavigate('gallery')} data-testid="nav-gallery-link">Gallery</button>
          <button onClick={() => onNavigate('custom')} data-testid="nav-custom-link">Custom cakes</button>
        </div>

        <div className="nav-actions">
          <NavLink to="/shop" className="search-button" data-testid="nav-search-button">
            <Search size={17} /> <span>Find a flavour</span>
          </NavLink>
          <button className="bag-button" onClick={onOpenCart} data-testid="cart-open-button">
            <ShoppingBag size={18} />
            <span>{totalItems || '00'}</span>
          </button>
          <button className="menu-toggle" onClick={onToggleMenu} data-testid="mobile-menu-button">
            {menuOpen ? <X /> : 'Menu'}
          </button>
        </div>
      </nav>
    </>
  );
}
