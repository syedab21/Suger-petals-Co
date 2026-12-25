import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { heroImage, logoUrl } from '../../data/media';
import { EASE, MaskLines, Reveal } from '../common/Reveal';
import { assetUrl } from '../../utils/assetUrl';

function RotatingBadge({ text = '100% EGGLESS • SWEETNESS IN EVERY BITE • ' }) {
  return (
    <div className="fb-badge" aria-hidden="true">
      <svg viewBox="0 0 200 200" className="fb-badge__ring">
        <defs>
          <path
            id="sp-badge-circle"
            d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0"
          />
        </defs>
        <text>
          <textPath href="#sp-badge-circle">{text}</textPath>
        </text>
      </svg>
      <img src={assetUrl(logoUrl)} alt="" className="fb-badge__center-logo" />
    </div>
  );
}

export default function HeroSection({ onShopClick, onCustomClick }) {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);

  const rotX = useSpring(useTransform(my, [-0.5, 0.5], [7, -7]), { stiffness: 120, damping: 18 });
  const rotY = useSpring(useTransform(mx, [-0.5, 0.5], [-9, 9]), { stiffness: 120, damping: 18 });

  const { scrollY } = useScroll();
  const imgY = useTransform(scrollY, [0, 800], [0, 90]);

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };

  const reset = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <section className="fb-hero fb-grain" id="home">
      <div className="fb-hero__copy">
        <motion.span
          className="fb-eyebrow"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE, delay: 0.1 }}
        >
          ✦ SUGAR PETALS CONFECTIONERIES · DOHA, QATAR
        </motion.span>

        <h1 className="fb-hero__h1">
          <MaskLines
            animateOnLoad
            delay={0.18}
            lines={[
              'Made for',
              <>
                your <i>sweetest</i>
              </>,
              'moments.',
            ]}
          />
        </h1>

        <Reveal as="p" className="fb-hero__intro" delay={0.35} y={24}>
          Your one-stop home bakery for customized 100% eggless cakes. From sculpted fondant cakes
          and floral cream cakes to tea time loaves, cupcakes, muffins, and cake pops.
        </Reveal>

        <motion.div
          className="fb-hero__actions"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE, delay: 0.45 }}
        >
          <button
            className="fb-btn fb-btn--primary"
            onClick={onShopClick}
            data-testid="hero-shop-button"
          >
            Shop the menu
            <span className="fb-btn__icon">
              <ArrowUpRight size={15} />
            </span>
          </button>

          <button
            className="fb-btn fb-btn--ghost"
            onClick={onCustomClick}
            data-testid="hero-custom-button"
          >
            Make it yours
            <span className="fb-btn__icon">
              <ArrowUpRight size={15} />
            </span>
          </button>
        </motion.div>

        <motion.div
          className="fb-hero__meta"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.65 }}
        >
          <div>
            <strong>100%</strong>
            <span>Eggless bakes</span>
          </div>
          <div>
            <strong>One-Stop</strong>
            <span>Cakes to cake pops</span>
          </div>
          <div>
            <strong>Zero</strong>
            <span>Preservatives</span>
          </div>
        </motion.div>
      </div>

      <div
        className="fb-hero__visual"
        onMouseMove={onMove}
        onMouseLeave={reset}
        style={{ perspective: 1200 }}
      >
        <motion.div
          className="fb-hero__tilt"
          style={{ rotateX: rotX, rotateY: rotY, transformStyle: 'preserve-3d' }}
        >
          <motion.div
            className="fb-hero__frame"
            initial={{ clipPath: 'inset(100% 0% 0% 0% round 999px 999px 28px 28px)' }}
            animate={{ clipPath: 'inset(0% 0% 0% 0% round 999px 999px 28px 28px)' }}
            transition={{ duration: 1.4, ease: EASE, delay: 0.3 }}
          >
            <motion.img
              src={assetUrl(heroImage.src)}
              alt={heroImage.alt}
              style={{ y: imgY }}
              initial={{ scale: 1.3 }}
              animate={{ scale: 1.12 }}
              transition={{ duration: 2.0, ease: EASE, delay: 0.3 }}
            />
          </motion.div>

          <motion.div
            className="fb-hero__chip"
            style={{ transform: 'translateZ(60px)' }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.05, duration: 0.8, ease: EASE }}
          >
            <span className="fb-hero__chip-num">6+</span>
            <span>
              Eggless categories
              <br />
              in one sweet stop
            </span>
          </motion.div>
        </motion.div>
        <RotatingBadge />
      </div>
    </section>
  );
}
