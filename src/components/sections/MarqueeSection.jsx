import { Cake } from 'lucide-react';

const MARQUEE_ITEMS = [
  'Freshly Baked',
  'No Preservatives',
  'Egg & Eggless',
  'Custom Themed Cakes',
  'Bento & Cupcakes',
  'Made to Order',
];

export default function MarqueeSection() {
  return (
    <section className="fb-marquee" aria-label="Bakery highlights">
      <div className="fb-marquee__track">
        <div className="fb-marquee__row">
          {MARQUEE_ITEMS.map((item, i) => (
            <span className="fb-marquee__item" key={i}>
              <span>{item}</span>
              <span className="fb-marquee__bullet" aria-hidden="true">
                <Cake size={24} strokeWidth={1.75} />
              </span>
            </span>
          ))}
        </div>
        <div className="fb-marquee__row" aria-hidden="true">
          {MARQUEE_ITEMS.map((item, i) => (
            <span className="fb-marquee__item" key={`dup-${i}`}>
              <span>{item}</span>
              <span className="fb-marquee__bullet">
                <Cake size={24} strokeWidth={1.75} />
              </span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
