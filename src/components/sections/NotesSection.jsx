import { Reveal } from '../common/Reveal';

export default function NotesSection() {
  return (
    <section className="notes section fb-grain">
      <Reveal y={16}>
        <span className="fb-eyebrow">✦ Kind Words</span>
      </Reveal>
      <Reveal delay={0.1} y={30}>
        <div className="quote">
          “Your kind words
          <br />
          will live here <i>soon.</i>”
        </div>
      </Reveal>
      <Reveal delay={0.2} y={16}>
        <div className="quote-foot">
          A little space reserved for the people who make our day.
        </div>
      </Reveal>
    </section>
  );
}
