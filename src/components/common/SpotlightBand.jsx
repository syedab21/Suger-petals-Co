import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { assetUrl } from '../../utils/assetUrl';

export default function SpotlightBand({ imageSrc, alt, tag = 'Artisanal Celebration Cakes' }) {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'center center'],
  });

  const inset = useTransform(scrollYProgress, [0, 1], [14, 0]);
  const clip = useTransform(inset, (v) => `inset(${v}% ${v}% ${v}% round 28px)`);
  const scale = useTransform(scrollYProgress, [0, 1], [1.22, 1]);

  return (
    <section className="fb-spotlight" aria-label={tag}>
      <div className="fb-spotlight__band" ref={containerRef}>
        <motion.div className="fb-spotlight__clip" style={{ clipPath: clip }}>
          <motion.img
            src={assetUrl(imageSrc)}
            alt={alt || tag}
            style={{ scale, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 55%' }}
            loading="lazy"
          />
          <div className="fb-spotlight__overlay" />
          <span className="fb-spotlight__tag">✦ {tag}</span>
        </motion.div>
      </div>
    </section>
  );
}
