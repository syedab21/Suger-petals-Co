import { motion } from 'framer-motion';

export default function CategoryFilter({
  categories,
  active,
  onChange,
  layoutId = 'active-pill',
  testIdPrefix = 'filter',
  className = '',
}) {
  return (
    <div className={`fb-filter-pills ${className}`} role="tablist">
      {categories.map((cat) => {
        const isSelected = active === cat;
        return (
          <button
            key={cat}
            className={`fb-filter-btn ${isSelected ? 'is-selected' : ''}`}
            onClick={() => onChange(cat)}
            role="tab"
            aria-selected={isSelected}
            data-testid={`${testIdPrefix}-${cat.toLowerCase()}`}
          >
            {isSelected && (
              <motion.span
                layoutId={layoutId}
                className="fb-filter-pill-bg"
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              />
            )}
            <span className="fb-filter-btn__text">{cat}</span>
          </button>
        );
      })}
    </div>
  );
}
