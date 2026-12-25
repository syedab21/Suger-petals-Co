import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { EASE, SectionHead } from '../common/Reveal';
import { assetUrl } from '../../utils/assetUrl';

const STEP_MS = 5000;

const CUSTOM_STEPS = [
  {
    title: 'Share your story',
    text: 'Tell us the occasion, colours, character, or mood — even a rough feeling is enough for us to design around.',
    image: '/images/hero/sugar-petals-hero.jpg',
  },
  {
    title: 'Choose flavour & style',
    text: 'Pick from Truffle Chocolate, Vanilla Berry, Rasmalai, Red Velvet, or Butterscotch — every recipe 100% eggless.',
    image: '/images/cakes/peacock-feather-berry-cake.jpg',
  },
  {
    title: 'Handcrafted details',
    text: 'Sculpted fondant toppers, floral cream piping, delicate sugar petals, and matching cupcakes or cake pops.',
    image: '/images/custom/harry-potter-fondant-cake.jpg',
  },
  {
    title: 'Fresh for the moment',
    text: 'Finished right before pickup so every layer arrives soft, vibrant, and ready to be the centerpiece.',
    image: '/images/custom/little-mermaid-ariel-cake.jpg',
  },
];

export default function CustomOrderSection({ onCustomClick }) {
  const [active, setActive] = useState(0);
  const containerRef = useRef(null);
  const isInView = useInView(containerRef, { amount: 0.3 });

  useEffect(() => {
    if (!isInView) return;
    const interval = setInterval(() => {
      setActive((prev) => (prev + 1) % CUSTOM_STEPS.length);
    }, STEP_MS);
    return () => clearInterval(interval);
  }, [isInView]);

  return (
    <section className="custom-section section fb-grain" id="custom" ref={containerRef}>
      <div className="fb-process-grid">
        <div className="fb-process__content">
          <SectionHead
            eyebrow="The One-of-a-Kind"
            lines={[
              'Your cake,',
              <>
                <i>your story.</i>
              </>,
            ]}
            lead="Themed cakes are crafted around your requirements. Additional charges apply depending on the selected theme and customization."
          />

          <ol className="fb-process__list">
            {CUSTOM_STEPS.map((step, i) => {
              const isCurrent = i === active;
              return (
                <li key={step.title}>
                  <button
                    className={`fb-process__step ${isCurrent ? 'is-active' : ''}`}
                    onClick={() => setActive(i)}
                    aria-current={isCurrent}
                  >
                    <span className="fb-process__num">0{i + 1}</span>
                    <span className="fb-process__title">{step.title}</span>
                    {isCurrent && (
                      <motion.span
                        key={`bar-${active}`}
                        className="fb-process__bar"
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: STEP_MS / 1000, ease: 'linear' }}
                        style={{ originX: 0 }}
                      />
                    )}
                  </button>
                </li>
              );
            })}
          </ol>

          <div className="fb-process__cta">
            <button
              className="fb-btn fb-btn--sage"
              onClick={onCustomClick}
              data-testid="custom-order-button"
            >
              Start a custom order
              <span className="fb-btn__icon">
                <ArrowUpRight size={15} />
              </span>
            </button>
          </div>
        </div>

        <div className="fb-process__stage">
          <AnimatePresence mode="wait">
            <motion.img
              key={CUSTOM_STEPS[active].image}
              src={assetUrl(CUSTOM_STEPS[active].image)}
              alt={CUSTOM_STEPS[active].title}
              initial={{ opacity: 0, scale: 1.08 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.85, ease: EASE }}
            />
          </AnimatePresence>
          <div className="fb-process__caption">
            <h3>{CUSTOM_STEPS[active].title}</h3>
            <p>{CUSTOM_STEPS[active].text}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
