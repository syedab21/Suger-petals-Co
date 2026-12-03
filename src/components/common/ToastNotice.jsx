import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, ShoppingBag } from 'lucide-react';
import { EASE } from './Reveal';

export default function ToastNotice({ notice, onOpenCart }) {
  return (
    <div className="toast-wrap" role="status" aria-live="polite">
      <AnimatePresence>
        {notice && (
          <motion.div
            className="toast"
            initial={{ y: -28, opacity: 0, scale: 0.96 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -24, opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.35, ease: EASE }}
            data-testid="cart-toast"
          >
            <CheckCircle2 size={18} className="toast__icon" />
            <span className="toast__text">{notice}</span>
            {onOpenCart && (
              <button
                type="button"
                className="toast__action"
                onClick={onOpenCart}
              >
                <ShoppingBag size={14} /> View Tray
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
