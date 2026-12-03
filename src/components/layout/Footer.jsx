import { logoUrl } from '../../data/media';

export default function Footer() {
  return (
    <footer>
      <div className="footer-brand">
        <img className="footer-logo" src={logoUrl} alt="Delicious Delight logo" />
        <h2>
          Delicious
          <br />
          <i>Delight</i>
        </h2>
      </div>

      <div className="footer-links">
        <div>
          <span>COME SAY HELLO</span>
          <strong>
            Add your phone
            <br />
            Add your email
          </strong>
        </div>
        <div>
          <span>FOLLOW ALONG</span>
          <strong>
            Add your Instagram
            <br />
            Add your social link
          </strong>
        </div>
        <div>
          <span>GOOD TO KNOW</span>
          <strong>
            Price on request
            <br />
            Made fresh for you
          </strong>
        </div>
      </div>

      <div className="footer-bottom">
        <span>© Delicious Delight · A home baker</span>
        <span>Made with sugar &amp; soul ✦</span>
      </div>
    </footer>
  );
}
