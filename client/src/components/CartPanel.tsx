import type { CartItem } from "../types";
import { calculateCartTotal, calculateDeliveryFee } from "../utils/cart";
import { formatPrice } from "../utils/format";

interface CartPanelProps {
  items: CartItem[];
  onQuantityChange: (productId: number, quantity: number) => void;
}

export function CartPanel({ items, onQuantityChange }: CartPanelProps) {
  const subtotal = calculateCartTotal(items);
  const delivery = calculateDeliveryFee(subtotal);

  return (
    <aside className="cart" id="cart" aria-label="Shopping cart">
      <h2>Your cart</h2>

      {items.length === 0 ? (
        <p className="empty">Your cart is empty.</p>
      ) : (
        <>
          <ul className="cart__list">
            {items.map((item) => (
              <li key={item.productId} className="cart__item">
                <div>
                  <div className="cart__name">{item.name}</div>
                  <div className="cart__unit">{formatPrice(item.price)} each</div>
                </div>
                <input
                  className="cart__qty"
                  type="number"
                  min={0}
                  value={item.quantity}
                  aria-label={`Quantity of ${item.name}`}
                  onChange={(e) => onQuantityChange(item.productId, Number(e.target.value))}
                />
              </li>
            ))}
          </ul>

          <dl className="cart__summary">
            <div>
              <dt>Subtotal</dt>
              <dd>{formatPrice(subtotal)}</dd>
            </div>
            <div>
              <dt>Delivery</dt>
              <dd>{delivery === 0 ? "Free" : formatPrice(delivery)}</dd>
            </div>
            <div className="cart__total">
              <dt>Total</dt>
              <dd>{formatPrice(subtotal + delivery)}</dd>
            </div>
          </dl>
        </>
      )}
    </aside>
  );
}
