import { Link } from 'react-router-dom';
import { Instagram, Mail, MapPin, Phone } from 'lucide-react';
import { logoUrl } from '../../data/media';
import { STORE_CONFIG } from '../../lib/supabase';
import { assetUrl } from '../../utils/assetUrl';

const SHOP_LINKS = [
  { label: 'Fondant Cakes', to: '/shop?category=Fondant%20Cakes' },
  { label: 'Cream Cakes', to: '/shop?category=Cream%20Cakes' },
  { label: 'Tea Time Cakes', to: '/shop?category=Tea%20Time%20Cakes' },
  { label: 'Cupcakes', to: '/shop?category=Cupcakes' },
  { label: 'Muffins', to: '/shop?category=Muffins' },
  { label: 'Cake Pops', to: '/shop?category=Cake%20Pops' },
  { label: 'Custom Cakes', to: '/custom-cakes' },
];

const EXPLORE_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'All products', to: '/shop' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'Custom cakes', to: '/custom-cakes' },
  { label: 'Checkout', to: '/checkout' },
];

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div className="footer-col footer-col--brand">
          <Link to="/" className="footer-brand">
            <img className="footer-logo" src={assetUrl(logoUrl)} alt="Sugar Petals Confectioneries logo" />
            <h2>
              Sugar <i>Petals</i>
            </h2>
          </Link>
          <p className="footer-tagline">
            Your one-stop home bakery for customized 100% eggless fondant cakes, cream cakes, tea
            time cakes, cupcakes, muffins, and cake pops.
          </p>
        </div>

        <div className="footer-col">
          <h3 className="footer-heading">SHOP</h3>
          <ul className="footer-list">
            {SHOP_LINKS.map((item) => (
              <li key={item.label}>
                <Link to={item.to}>{item.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="footer-col">
          <h3 className="footer-heading">EXPLORE</h3>
          <ul className="footer-list">
            {EXPLORE_LINKS.map((item) => (
              <li key={item.label}>
                <Link to={item.to}>{item.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="footer-col">
          <h3 className="footer-heading">SAY HELLO</h3>
          <ul className="footer-list footer-list--contact">
            <li>
              <Mail size={15} aria-hidden="true" />
              <a href={`mailto:${STORE_CONFIG.adminEmail}`}>{STORE_CONFIG.adminEmail}</a>
            </li>
            {STORE_CONFIG.whatsappNumber && (
              <li>
                <Phone size={15} aria-hidden="true" />
                <a href={`tel:+${STORE_CONFIG.whatsappNumber}`}>{STORE_CONFIG.phoneDisplay}</a>
              </li>
            )}
            <li>
              <MapPin size={15} aria-hidden="true" />
              <span>Doha, Qatar</span>
            </li>
            {STORE_CONFIG.instagramUrl && (
              <li>
                <Instagram size={15} aria-hidden="true" />
                <a href={STORE_CONFIG.instagramUrl} target="_blank" rel="noopener noreferrer">
                  {STORE_CONFIG.instagramHandle || 'Instagram'}
                </a>
              </li>
            )}
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Sugar Petals Confectioneries. Baked fresh with care.</span>
        <span>Sweetness in every bite — 100% eggless, made to order.</span>
      </div>
    </footer>
  );
}
