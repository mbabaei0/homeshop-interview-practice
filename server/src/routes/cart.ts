import { Router } from "express";
import type { CartStore } from "../services/cartStore.js";
import { parseNonNegativeInt, parsePositiveInt } from "../validation.js";

export function createCartRouter(cartStore: CartStore) {
  const router = Router();

  /** GET /api/cart */
  router.get("/", (_req, res) => {
    res.json(cartStore.getCart());
  });

  /** POST /api/cart/items  body: { productId: number, quantity?: number } */
  router.post("/items", (req, res) => {
    const productId = parsePositiveInt(req.body?.productId, "productId");
    const quantity = parsePositiveInt(req.body?.quantity, "quantity", 1);
    res.status(201).json(cartStore.addItem(productId, quantity));
  });

  /** PATCH /api/cart/items/:productId  body: { quantity: number } (0 removes) */
  router.patch("/items/:productId", (req, res) => {
    const productId = parsePositiveInt(req.params.productId, "productId");
    const quantity = parseNonNegativeInt(req.body?.quantity, "quantity");
    res.json(cartStore.updateItem(productId, quantity));
  });

  /** DELETE /api/cart/items/:productId */
  router.delete("/items/:productId", (req, res) => {
    const productId = parsePositiveInt(req.params.productId, "productId");
    res.json(cartStore.removeItem(productId));
  });

  /** DELETE /api/cart */
  router.delete("/", (_req, res) => {
    res.json(cartStore.clear());
  });

  return router;
}
