import { motion } from 'framer-motion';

export const EASE = [0.22, 1, 0.36, 1];

const lineVariants = {
  hidden: { y: '105%' },
  shown: (delay) => ({
    y: '0%',
    transition: { duration: 1.1, ease: EASE, delay },
  }),
};

export const MaskLines = ({ lines, className, delay = 0, animateOnLoad = false }) => {
  const trigger = animateOnLoad
    ? { animate: 'shown' }
    : { whileInView: 'shown', viewport: { once: true, amount: 0 } };

  return (
    <motion.span className={className} style={{ display: 'block' }} initial="hidden" {...trigger}>
      {lines.map((line, i) => (
        <span className="fb-mask" key={i} style={{ display: 'block', overflow: 'hidden' }}>
          <motion.span variants={lineVariants} custom={delay + i * 0.12} style={{ display: 'block' }}>
            {line}
          </motion.span>
        </span>
      ))}
    </motion.span>
  );
};

export const Reveal = ({ children, delay = 0, y = 40, className, as = 'div', ...rest }) => {
  const Comp = motion[as];
  return (
    <Comp
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.9, ease: EASE, delay }}
      {...rest}
    >
      {children}
    </Comp>
  );
};

export const SectionHead = ({ eyebrow, lines, lead, align = 'left' }) => (
  <div className={`fb-head fb-head--${align}`}>
    {eyebrow && (
      <Reveal y={16}>
        <span className="fb-eyebrow">✦ {eyebrow}</span>
      </Reveal>
    )}
    <h2 className="fb-h2">
      <MaskLines lines={lines} />
    </h2>
    {lead && (
      <Reveal delay={0.15}>
        <p className="fb-lead">{lead}</p>
      </Reveal>
    )}
  </div>
);
