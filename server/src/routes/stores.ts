import { Router } from "express";
import { HttpError } from "../middleware/errorHandler.js";
import type { StoreRepository } from "../services/storeRepository.js";

export function createStoresRouter(stores: StoreRepository | null) {
  const router = Router();

  /** GET /api/stores – the only data that comes from Postgres. */
  router.get("/", async (_req, res) => {
    if (!stores) {
      throw new HttpError(503, "Database not configured: DATABASE_URL is not set (see server/.env.example)");
    }

    try {
      res.json(await stores.listStores());
    } catch (err) {
      console.error("Failed to load stores:", (err as Error).message);
      throw new HttpError(503, "Database unavailable. Is `docker compose up` running?");
    }
  });

  return router;
}
