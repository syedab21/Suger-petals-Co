import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { galleryCategories, galleryImages } from '../../data/media';
import CategoryFilter from '../common/CategoryFilter';
import { EASE, Reveal, SectionHead } from '../common/Reveal';

export default function GallerySection() {
  const [activeCategory, setActiveCategory] = useState('All');

  const visibleImages = useMemo(
    () =>
      activeCategory === 'All'
        ? galleryImages
        : galleryImages.filter((img) => img.category === activeCategory),
    [activeCategory],
  );

  return (
    <section className="gallery-section section" id="gallery">
      <div className="gallery-heading">
        <SectionHead
          eyebrow="From Our Gallery"
          lines={[
            'Made for',
            <>
              <i>their moment.</i>
            </>,
          ]}
        />
        <Reveal delay={0.15} y={24}>
          <p className="fb-lead">
            Every custom cake begins with a feeling. Browse our real bakes across cakes, bento
            boxes, cupcakes, and custom themes.
          </p>
        </Reveal>
      </div>

      <div className="gallery-filters">
        <CategoryFilter
          categories={galleryCategories}
          active={activeCategory}
          onChange={setActiveCategory}
          layoutId="gallery-active-pill"
          testIdPrefix="gallery-filter"
        />
      </div>

      <div className="gallery-grid">
        {visibleImages.map((image, index) => (
          <motion.div
            key={image.src}
            className="gallery-photo fb-img-zoom"
            layout
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE, delay: Math.min(index * 0.025, 0.25) }}
          >
            <img src={image.src} alt={image.alt} loading="lazy" />
            <span>
              {String(index + 1).padStart(2, '0')} / {image.category} · {image.title}
            </span>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
