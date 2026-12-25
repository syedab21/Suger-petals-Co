import { motion } from 'framer-motion';
import { CakeSlice, HeartHandshake, Leaf, Sparkles, Utensils } from 'lucide-react';
import { EASE, SectionHead } from '../common/Reveal';
import { assetUrl } from '../../utils/assetUrl';

const BENTO_CARDS = [
  {
    area: 'a',
    tone: 'ink',
    icon: <CakeSlice size={18} />,
    title: 'Handcrafted in small batches',
    text: 'Every sponge, ganache, and buttercream swirl is whipped from scratch right before your celebration — never frozen, never rushed.',
    image: '/images/cakes/peacock-feather-berry-cake.jpg',
    imagePosition: 'center 35%',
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
    title: '100% eggless kitchen',
    text: 'Every fondant cake, cream cake, tea loaf, cupcake, muffin, and cake pop is baked completely eggless.',
  },
  {
    area: 'd',
    tone: 'terra',
    layout: 'split',
    icon: <Sparkles size={18} />,
    title: 'Custom themes for every age',
    text: 'From sculpted fondant characters and kids’ themes to elegant floral cream tiers for weddings and milestones.',
    image: '/images/custom/harry-potter-fondant-cake.jpg',
    imagePosition: 'center 35%',
  },
  {
    area: 'e',
    tone: 'ink',
    layout: 'split',
    icon: <HeartHandshake size={18} />,
    title: 'Everything in one sweet stop',
    text: 'Pair a centerpiece cake with matching cupcakes, bakery-style muffins, tea time loaves, and hand-dipped cake pops.',
    image: '/images/muffins/bakery-muffins.jpg',
    imagePosition: 'center center',
  },
];

export default function WhySection() {
  return (
    <section className="why section">
      <SectionHead
        eyebrow="Why Sugar Petals"
        lines={[
          'Sweetness in',
          <>
            <i>every</i> bite.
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
                  src={assetUrl(card.image)}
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
