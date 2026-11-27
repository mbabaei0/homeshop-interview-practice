import type { CartItem } from "../types";

/** Number of units in the cart (shown on the cart badge). */
export function countCartItems(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

/** Total price of everything in the cart, in SEK. */
export function calculateCartTotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.price, 0);
}

/** Orders above this amount get free delivery. */
export const FREE_DELIVERY_THRESHOLD = 5000;
export const DELIVERY_FEE = 499;

export function calculateDeliveryFee(subtotal: number): number {
  if (subtotal === 0) return 0;
  return subtotal > FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
}
