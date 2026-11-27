import { Router } from "express";
import { HttpError } from "../middleware/errorHandler.js";
import { findProduct, listProducts } from "../services/productService.js";
import { simulateSearchLatency } from "../services/searchLatency.js";
import type { Product } from "../types.js";
import { isCategory, parsePositiveInt } from "../validation.js";

const DEFAULT_LIMIT = 8;
const MAX_LIMIT = 50;

export function createProductsRouter(products: Product[]) {
  const router = Router();

  /**
   * GET /api/products?search=&category=&page=1&limit=8
   */
  router.get("/", async (req, res) => {
    const { search, category } = req.query;

    if (category !== undefined && category !== "" && !isCategory(category)) {
      throw new HttpError(400, `Unknown category: ${String(category)}`);
    }

    const page = parsePositiveInt(req.query.page, "page", 1);
    const limit = Math.min(parsePositiveInt(req.query.limit, "limit", DEFAULT_LIMIT), MAX_LIMIT);

    await simulateSearchLatency(typeof search === "string" ? search : undefined);

    const result = listProducts(products, {
      search: typeof search === "string" ? search : undefined,
      category: isCategory(category) ? category : undefined,
      page,
      limit,
    });

    res.json(result);
  });

  /**
   * GET /api/products/:id
   */
  router.get("/:id", (req, res) => {
    const id = parsePositiveInt(req.params.id, "id");
    const product = findProduct(products, id);

    if (!product) {
      throw new HttpError(404, `Product ${id} not found`);
    }

    res.json(product);
  });

  return router;
}
