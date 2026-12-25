import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Minus, Plus, X } from 'lucide-react';
import ProductArt from '../common/ProductArt';
import { EASE } from '../common/Reveal';
import { assetUrl } from '../../utils/assetUrl';

export default function CartDrawer({
  isOpen,
  items,
  totalItems,
  onClose,
  onUpdateQty,
  onCheckout,
  onExploreMenu,
}) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="drawer-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3, ease: EASE }}
          onClick={onClose}
          data-lenis-prevent
        >
          <motion.aside
            className="cart-drawer"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.45, ease: EASE }}
            onClick={(e) => e.stopPropagation()}
            data-lenis-prevent
          >
            <div className="drawer-head">
              <h2>
                Your tray <span>({totalItems})</span>
              </h2>
              <button onClick={onClose} data-testid="cart-close-button" aria-label="Close tray">
                <X size={18} />
              </button>
            </div>

            {items.length ? (
              <>
                <div className="cart-items" data-lenis-prevent>
                  {items.map((item) => {
                    const itemKey = item.cartKey || item.id || item.name;
                    return (
                    <div key={itemKey} className="cart-item">
                      {item.image ? (
                        <img className="cart-thumb" src={assetUrl(item.image)} alt={item.name} />
                      ) : (
                        <ProductArt type={item.type} />
                      )}
                      <div>
                        <h3>{item.name}</h3>
                        <span>{item.price_formatted || 'Price on request'}</span>
                        <div className="quantity">
                          <button
                            onClick={() => onUpdateQty(itemKey, -1)}
                            data-testid={`decrease-${item.type}`}
                            aria-label={`Decrease ${item.name} quantity`}
                          >
                            <Minus size={13} />
                          </button>
                          <b>{item.quantity}</b>
                          <button
                            onClick={() => onUpdateQty(itemKey, 1)}
                            data-testid={`increase-${item.type}`}
                            aria-label={`Increase ${item.name} quantity`}
                          >
                            <Plus size={13} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                  })}
                </div>
                <button
                  className="fb-btn fb-btn--primary checkout"
                  onClick={onCheckout}
                  data-testid="checkout-button"
                >
                  Proceed to COD Checkout
                  <span className="fb-btn__icon">
                    <ArrowUpRight size={15} />
                  </span>
                </button>
              </>
            ) : (
              <div className="empty-cart">
                <span>🍰</span>
                <p>
                  Your tray is waiting
                  <br />
                  for something lovely.
                </p>
                <button
                  className="fb-btn fb-btn--dark"
                  onClick={onExploreMenu}
                  data-testid="empty-cart-menu-button"
                >
                  Explore the menu
                  <span className="fb-btn__icon">
                    <ArrowUpRight size={15} />
                  </span>
                </button>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
