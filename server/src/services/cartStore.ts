import { HttpError } from "../middleware/errorHandler.js";
import type { Cart, CartItem, Product } from "../types.js";
import { findProduct } from "./productService.js";

/**
 * A single shared in-memory cart. Good enough for a demo – there are no users
 * or sessions, so everyone talking to this server shares the same cart.
 */
export class CartStore {
  /** productId -> quantity */
  private readonly quantities = new Map<number, number>();

  constructor(private readonly products: Product[]) {}

  getCart(): Cart {
    const items: CartItem[] = [];

    for (const [productId, quantity] of this.quantities) {
      const product = findProduct(this.products, productId);
      if (!product) continue;

      items.push({
        productId,
        name: product.name,
        price: product.price,
        category: product.category,
        quantity,
      });
    }

    return { items };
  }

  addItem(productId: number, quantity: number): Cart {
    const product = this.requireProduct(productId);
    const newQuantity = (this.quantities.get(productId) ?? 0) + quantity;

    if (newQuantity >= product.stock) {
      throw new HttpError(409, `Not enough stock for ${product.name}`);
    }

    this.quantities.set(productId, newQuantity);
    return this.getCart();
  }

  updateItem(productId: number, quantity: number): Cart {
    const product = this.requireProduct(productId);

    if (!this.quantities.has(productId)) {
      throw new HttpError(404, "Item is not in the cart");
    }

    if (quantity === 0) {
      this.quantities.delete(productId);
      return this.getCart();
    }

    if (quantity > product.stock) {
      throw new HttpError(409, `Not enough stock for ${product.name}`);
    }

    this.quantities.set(productId, quantity);
    return this.getCart();
  }

  removeItem(productId: number): Cart {
    if (!this.quantities.delete(productId)) {
      throw new HttpError(404, "Item is not in the cart");
    }
    return this.getCart();
  }

  clear(): Cart {
    this.quantities.clear();
    return this.getCart();
  }

  private requireProduct(productId: number): Product {
    const product = findProduct(this.products, productId);
    if (!product) {
      throw new HttpError(404, `Product ${productId} not found`);
    }
    return product;
  }
}
