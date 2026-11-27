import { Router } from "express";
import type { Product } from "../types.js";
import { CATEGORIES } from "../validation.js";

export function createCategoriesRouter(products: Product[]) {
  const router = Router();

  /**
   * GET /api/categories -> [{ id: "sofas", productCount: 5 }, ...]
   */
  router.get("/", (_req, res) => {
    const categories = CATEGORIES.map((id) => ({
      id,
      productCount: products.filter((product) => product.category === id).length,
    }));
    res.json(categories);
  });

  return router;
}
