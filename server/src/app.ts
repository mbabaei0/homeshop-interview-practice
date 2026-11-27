import express from "express";
import { products as seedProducts } from "./data/products.js";
import { createPool } from "./db.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { createCartRouter } from "./routes/cart.js";
import { createCategoriesRouter } from "./routes/categories.js";
import { createProductsRouter } from "./routes/products.js";
import { createStoresRouter } from "./routes/stores.js";
import { CartStore } from "./services/cartStore.js";
import { PgStoreRepository, type StoreRepository } from "./services/storeRepository.js";
import type { Product } from "./types.js";

export interface AppOptions {
  products?: Product[];
  /** Defaults to a Postgres-backed repository (null if DATABASE_URL is unset). Tests pass a fake. */
  stores?: StoreRepository | null;
}

function defaultStoreRepository(): StoreRepository | null {
  const pool = createPool();
  return pool ? new PgStoreRepository(pool) : null;
}

/**
 * Builds the Express app. Kept separate from `index.ts` so tests can create
 * a fresh app (with its own in-memory cart) without opening a port.
 */
export function createApp({ products = seedProducts, stores = defaultStoreRepository() }: AppOptions = {}) {
  const app = express();
  const cartStore = new CartStore(products);

  app.use(express.json());

  app.get("/api/health", async (_req, res) => {
    let database: "up" | "down" | "not configured" = "not configured";
    if (stores) {
      database = await stores.ping().then(
        () => "up" as const,
        () => "down" as const,
      );
    }
    res.json({ status: "ok", database });
  });

  app.use("/api/products", createProductsRouter(products));
  app.use("/api/categories", createCategoriesRouter(products));
  app.use("/api/cart", createCartRouter(cartStore));
  app.use("/api/stores", createStoresRouter(stores));

  app.use("/api", (_req, res) => {
    res.status(404).json({ error: "Not found" });
  });

  app.use(errorHandler);

  return app;
}
