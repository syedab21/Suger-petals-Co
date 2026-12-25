import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, Search } from 'lucide-react';
import { categories as defaultCategories } from '../../data/products';
import ProductArt from '../common/ProductArt';
import CategoryFilter from '../common/CategoryFilter';
import { EASE, SectionHead } from '../common/Reveal';
import { assetUrl } from '../../utils/assetUrl';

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
            <>
              Pick your <i>pleasure.</i>
            </>,
          ]}
        />
      </div>

      <div className="menu-toolbar">
        <CategoryFilter
          categories={categories}
          active={filter}
          onChange={onFilterChange}
          layoutId="menu-active-pill"
          testIdPrefix="category-filter"
        />

        <div className="search-field">
          <Search size={16} aria-hidden="true" />
          <input
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Search the menu"
            aria-label="Search the menu"
            data-testid="product-search-input"
          />
        </div>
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
                  <img className="card-photo" src={assetUrl(product.image)} alt={product.name} loading="lazy" />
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
              <Link
                to={`/product/${encodeURIComponent(product.id || product.name)}`}
                className="add-button"
                aria-label={`Choose weight for ${product.name}`}
                data-testid={`add-product-${product.type}`}
              >
                <Plus size={18} />
              </Link>
            </div>
            <span className="price">{product.price_formatted || 'Price on request'}</span>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
