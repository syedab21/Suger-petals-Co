import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, Search } from 'lucide-react';
import { categories as defaultCategories } from '../../data/products';
import ProductArt from '../common/ProductArt';
import CategoryFilter from '../common/CategoryFilter';
import { EASE, Reveal, SectionHead } from '../common/Reveal';

export default function MenuSection({
  categories = defaultCategories,
  filter,
  query,
  products,
  onFilterChange,
  onQueryChange,
  onAddProduct,
}) {
  return (
    <section className="menu-section section" id="menu">
      <div className="menu-heading">
        <SectionHead
          eyebrow="The Good Stuff"
          lines={[
            'Pick your',
            <>
              <i>pleasure.</i>
            </>,
          ]}
        />

        <Reveal className="menu-side" delay={0.15} y={24}>
          <p>
            Every bake is a blank canvas for a beautiful moment. Browse the menu, then make it
            yours.
          </p>
          <div className="search-field">
            <Search size={16} />
            <input
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Search the menu"
              data-testid="product-search-input"
            />
          </div>
        </Reveal>
      </div>

      <div className="menu-filters">
        <CategoryFilter
          categories={categories}
          active={filter}
          onChange={onFilterChange}
          layoutId="menu-active-pill"
          testIdPrefix="category-filter"
        />
      </div>

      <div className="product-grid">
        {products.map((product, index) => (
          <motion.article
            key={product.name}
            className="product-card"
            layout
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE, delay: index * 0.03 }}
          >
            <Link
              to={`/product/${encodeURIComponent(product.id || product.name)}`}
              className="card-link"
            >
              <div className="card-image fb-img-zoom">
                {product.image ? (
                  <img className="card-photo" src={product.image} alt={product.name} loading="lazy" />
                ) : (
                  <ProductArt type={product.type} />
                )}
                <span className="card-number">{String(index + 1).padStart(2, '0')}</span>
              </div>
            </Link>
            <div className="card-info">
              <Link
                to={`/product/${encodeURIComponent(product.id || product.name)}`}
                className="card-link"
              >
                <h3>{product.name}</h3>
                <p>{product.description}</p>
              </Link>
              <button
                className="add-button"
                onClick={(e) => {
                  e.stopPropagation();
                  onAddProduct(product);
                }}
                aria-label={`Add ${product.name} to tray`}
                data-testid={`add-product-${product.type}`}
              >
                <Plus size={18} />
              </button>
            </div>
            <span className="price">{product.price_formatted || 'Price on request'}</span>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
