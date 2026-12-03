import { ArrowUpRight } from 'lucide-react';
import { Reveal, SectionHead } from '../common/Reveal';

export default function StorySection({ onCustomClick }) {
  return (
    <section className="story section" id="story">
      <div className="story-grid">
        <SectionHead
          eyebrow="Our Little World"
          lines={[
            'A home bakery',
            <>
              with a <i>big</i> heart.
            </>,
          ]}
        />

        <Reveal delay={0.15} y={32}>
          <p className="large-copy">
            From the first whisk to the final flourish, every Delicious Delight bake is made by
            hand, for the people you love.
          </p>
          <p className="muted-copy">
            Orders taken for all occasions. Egg and eggless options available. No preservatives,
            freshly baked. All types of cakes, cupcakes, bento cakes, brownies, and many more.
          </p>
          <button
            className="fb-btn fb-btn--dark"
            onClick={onCustomClick}
            data-testid="story-custom-button"
          >
            Tell us your idea
            <span className="fb-btn__icon">
              <ArrowUpRight size={15} />
            </span>
          </button>
        </Reveal>
      </div>

      <Reveal className="values" delay={0.2} y={24}>
        <div>
          <strong>01</strong>
          <span>
            Fresh,
            <br />
            always
          </span>
        </div>
        <div>
          <strong>02</strong>
          <span>
            Made
            <br />
            personal
          </span>
        </div>
        <div>
          <strong>03</strong>
          <span>
            Joy in
            <br />
            every bite
          </span>
        </div>
      </Reveal>
    </section>
  );
}
