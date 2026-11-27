import { useCallback, useEffect, useState } from "react";
import * as api from "../api";
import type { Cart } from "../types";

export function useCart() {
  const [cart, setCart] = useState<Cart>({ items: [] });

  useEffect(() => {
    api.fetchCart().then(setCart).catch(console.error);
  }, []);

  const addItem = useCallback(async (productId: number) => {
    try {
      setCart(await api.addToCart(productId));
    } catch (err) {
      console.error("Failed to add to cart", err);
    }
  }, []);

  const updateQuantity = useCallback(async (productId: number, quantity: number) => {
    try {
      setCart(await api.updateCartItem(productId, quantity));
    } catch (err) {
      console.error("Failed to update cart", err);
    }
  }, []);

  return { cart, addItem, updateQuantity };
}
