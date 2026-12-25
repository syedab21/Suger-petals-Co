import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, X } from 'lucide-react';
import { EASE } from '../common/Reveal';

export default function CustomOrderModal({ isOpen, onClose, onSubmitSuccess }) {
  const handleSubmit = (e) => {
    e.preventDefault();
    onClose();
    onSubmitSuccess();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3, ease: EASE }}
          onClick={onClose}
          data-lenis-prevent
        >
          <motion.div
            className="custom-modal"
            initial={{ y: 35, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 20, opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.45, ease: EASE }}
            onClick={(e) => e.stopPropagation()}
            data-lenis-prevent
          >
            <button
              className="modal-close"
              onClick={onClose}
              data-testid="custom-modal-close"
              aria-label="Close custom order form"
            >
              <X size={18} />
            </button>
            <span className="fb-eyebrow">✦ Let’s Make Something Lovely</span>
            <h2>
              Tell us about
              <br />
              <i>your cake.</i>
            </h2>

            <form onSubmit={handleSubmit}>
              <label>
                Your name
                <input required placeholder="The name on the cake" data-testid="custom-name-input" />
              </label>

              <div className="form-row">
                <label>
                  Flavour
                  <select required data-testid="custom-flavour-select">
                    <option value="">Choose one</option>
                    <option>Chocolate</option>
                    <option>Vanilla</option>
                    <option>Rasmalai</option>
                    <option>Something else</option>
                  </select>
                </label>

                <label>
                  Cake style
                  <select required data-testid="custom-egg-select">
                    <option value="">Choose one</option>
                    <option>Cream Cake (Eggless)</option>
                    <option>Fondant Cake (Eggless)</option>
                    <option>Tea Time Cake (Eggless)</option>
                  </select>
                </label>
              </div>

              <div className="form-row">
                <label>
                  Occasion
                  <input
                    required
                    placeholder="Birthday, wedding, just because…"
                    data-testid="custom-occasion-input"
                  />
                </label>

                <label>
                  Preferred date
                  <input required type="date" data-testid="custom-date-input" />
                </label>
              </div>

              <label>
                Tell us your vision
                <textarea
                  required
                  placeholder="Theme, colours, size, little details…"
                  data-testid="custom-details-input"
                />
              </label>

              <button className="fb-btn fb-btn--primary" type="submit" data-testid="custom-submit-button">
                Send my cake idea
                <span className="fb-btn__icon">
                  <ArrowUpRight size={15} />
                </span>
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
