import { NavLink } from 'react-router-dom';
import { Search, ShoppingBag, X } from 'lucide-react';
import { logoUrl } from '../../data/media';
import { assetUrl } from '../../utils/assetUrl';

export default function Navbar({ totalItems, menuOpen, onToggleMenu, onOpenCart, onNavigate }) {
  return (
    <>
      <div className="top-note">
        CUSTOMIZED 100% EGGLESS CAKES <span>·</span> ONE-STOP CONFECTIONERY <span>·</span> DOHA, QATAR
      </div>
      <nav className="nav">
        <button className="brand" onClick={() => onNavigate('home')} data-testid="brand-home-link">
          <img className="brand-logo" src={assetUrl(logoUrl)} alt="Sugar Petals Confectioneries logo" />
          <span>
            Sugar
            <br />
            <em>Petals</em>
          </span>
        </button>

        <div className={`nav-links ${menuOpen ? 'is-open' : ''}`}>
          <button onClick={() => onNavigate('menu')} data-testid="nav-menu-link">The menu</button>
          <NavLink
            to="/shop"
            className={({ isActive }) => `nav-route-link ${isActive ? 'is-active' : ''}`}
            onClick={() => menuOpen && onToggleMenu()}
            data-testid="nav-shop-link"
          >
            Shop
          </NavLink>
          <button onClick={() => onNavigate('story')} data-testid="nav-story-link">Our story</button>
          <NavLink
            to="/gallery"
            className={({ isActive }) => `nav-route-link ${isActive ? 'is-active' : ''}`}
            onClick={() => menuOpen && onToggleMenu()}
            data-testid="nav-gallery-link"
          >
            Gallery
          </NavLink>
          <NavLink
            to="/custom-cakes"
            className={({ isActive }) => `nav-route-link ${isActive ? 'is-active' : ''}`}
            onClick={() => menuOpen && onToggleMenu()}
            data-testid="nav-custom-link"
          >
            Custom cakes
          </NavLink>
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
