import { Link } from 'react-router-dom';
import { Instagram, Mail, MapPin, Phone } from 'lucide-react';
import { logoUrl } from '../../data/media';

const INSTAGRAM_URL =
  'https://www.instagram.com/delicious.delight.qa?utm_source=qr&hvrq=MXVwOXBqNnNzMzd4cw==';

const SHOP_LINKS = [
  { label: 'Cakes', to: '/shop?category=Cakes' },
  { label: 'Bento', to: '/shop?category=Bento' },
  { label: 'Cupcakes', to: '/shop?category=Cupcakes' },
  { label: 'Brownies', to: '/shop?category=Brownies' },
  { label: 'Cookies', to: '/shop?category=Cookies' },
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
            <img className="footer-logo" src={logoUrl} alt="Delicious Delight logo" />
            <h2>
              Delicious <i>Delight</i>
            </h2>
          </Link>
          <p className="footer-tagline">
            Small-batch celebration cakes &amp; desserts, baked fresh by hand in our home kitchen.
            Egg &amp; eggless, made to order.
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
              <a href="mailto:delicious.delight.qa@gmail.com">delicious.delight.qa@gmail.com</a>
            </li>
            <li>
              <Phone size={15} aria-hidden="true" />
              <a href="tel:+97474002804">+97474002804</a>
            </li>
            <li>
              <MapPin size={15} aria-hidden="true" />
              <span>Doha, Qatar</span>
            </li>
            <li>
              <Instagram size={15} aria-hidden="true" />
              <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
                @delicious.delight.qa
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Delicious Delight. Baked fresh with care.</span>
        <span>Made with sugar &amp; soul — just for your moment.</span>
      </div>
    </footer>
  );
}
