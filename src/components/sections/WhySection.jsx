import { motion } from 'framer-motion';
import { CakeSlice, HeartHandshake, Leaf, Sparkles, Utensils } from 'lucide-react';
import { EASE, SectionHead } from '../common/Reveal';

const BENTO_CARDS = [
  {
    area: 'a',
    tone: 'ink',
    icon: <CakeSlice size={18} />,
    title: 'Handcrafted in small batches',
    text: 'Every sponge, ganache, and buttercream swirl is whipped from scratch right before your celebration — never frozen, never rushed.',
    image: '/images/cakes/bride-to-be-two-tier.jpeg',
    imagePosition: 'center 28%',
  },
  {
    area: 'b',
    tone: 'sage',
    icon: <Leaf size={18} />,
    title: 'Zero preservatives',
    text: 'Real butter, quality cocoa, and pure flavours so every slice tastes genuinely homemade.',
  },
  {
    area: 'c',
    tone: 'paper',
    icon: <Utensils size={18} />,
    title: 'Egg & eggless choices',
    text: 'Every cake and cupcake recipe is perfected in both egg and eggless versions.',
  },
  {
    area: 'd',
    tone: 'terra',
    layout: 'split',
    icon: <Sparkles size={18} />,
    title: 'Custom themes for every age',
    text: 'From milestone baby cakes and gaming themes to elegant bridal tiers and corporate celebrations.',
    image: '/images/custom/fairy-garden-two-tier.jpeg',
    imagePosition: 'center 25%',
  },
  {
    area: 'e',
    tone: 'ink',
    layout: 'split',
    icon: <HeartHandshake size={18} />,
    title: 'Made for moments big & small',
    text: 'Whether it is a 2-tier centerpiece or a single “Sweet as You” bento box, every detail gets our full care.',
    image: '/images/bento/sweet-as-you-heart.jpeg',
    imagePosition: 'center center',
  },
];

export default function WhySection() {
  return (
    <section className="why section">
      <SectionHead
        eyebrow="Why Delicious Delight"
        lines={[
          'Small details.',
          <>
            <i>Lots</i> of delight.
          </>,
        ]}
      />

      <div className="fb-bento">
        {BENTO_CARDS.map((card, index) => (
          <motion.article
            key={card.title}
            className={`fb-bento__card fb-bento__card--${card.tone} ${
              card.layout === 'split' ? 'fb-bento__card--split' : ''
            }`}
            data-area={card.area}
            initial={{ opacity: 0, y: 36 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.8, ease: EASE, delay: index * 0.08 }}
            whileHover={{ y: -6 }}
          >
            {card.image && (
              <div className="fb-bento__media">
                <img
                  src={card.image}
                  alt={card.title}
                  loading="lazy"
                  style={card.imagePosition ? { objectPosition: card.imagePosition } : undefined}
                />
              </div>
            )}
            <div className="fb-bento__body">
              <span className="fb-bento__icon">{card.icon}</span>
              <h3 className="fb-bento__title">{card.title}</h3>
              <p className="fb-bento__text">{card.text}</p>
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
