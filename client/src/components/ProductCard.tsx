import type { Product } from "../types";
import { CATEGORY_ICONS, formatPrice } from "../utils/format";

const LOW_STOCK_THRESHOLD = 5;

interface ProductCardProps {
  product: Product;
  onAddToCart: (productId: number) => void;
}

export function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const outOfStock = product.stock === 0;

  return (
    <article className="card">
      <div className="card__image" aria-hidden="true">
        {CATEGORY_ICONS[product.category]}
      </div>
      <div className="card__body">
        <h3 className="card__title">{product.name}</h3>
        <p className="card__description">{product.description}</p>
        <p className="card__price">{formatPrice(product.price)}</p>

        {outOfStock ? (
          <p className="stock stock--out">Out of stock</p>
        ) : product.stock < LOW_STOCK_THRESHOLD ? (
          <p className="stock stock--low">Only {product.stock} left</p>
        ) : (
          <p className="stock">In stock</p>
        )}

        <button
          className="button"
          disabled={outOfStock}
          onClick={() => onAddToCart(product.id)}
        >
          Add to cart
        </button>
      </div>
    </article>
  );
}
