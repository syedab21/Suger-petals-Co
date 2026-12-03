import { products } from '../../data/products';

export default function ProductArt({ type, large = false }) {
  const emoji = products.find((p) => p.type === type)?.emoji || '🍰';

  return (
    <div className={`product-art ${type} ${large ? 'art-large' : ''}`}>
      <span>{emoji}</span>
      <i />
      <b>
        Delicious
        <br />
        Delight
      </b>
    </div>
  );
}
