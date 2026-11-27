import express from "express";
import { products as seedProducts } from "./data/products.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { createCartRouter } from "./routes/cart.js";
import { createCategoriesRouter } from "./routes/categories.js";
import { createProductsRouter } from "./routes/products.js";
import { CartStore } from "./services/cartStore.js";
import type { Product } from "./types.js";

export interface AppOptions {
  products?: Product[];
}

/**
 * Builds the Express app. Kept separate from `index.ts` so tests can create
 * a fresh app (with its own in-memory cart) without opening a port.
 */
export function createApp({ products = seedProducts }: AppOptions = {}) {
  const app = express();
  const cartStore = new CartStore(products);

  app.use(express.json());

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.use("/api/products", createProductsRouter(products));
  app.use("/api/categories", createCategoriesRouter(products));
  app.use("/api/cart", createCartRouter(cartStore));

  app.use("/api", (_req, res) => {
    res.status(404).json({ error: "Not found" });
  });

  app.use(errorHandler);

  return app;
}
