import type pg from "pg";
import type { Store } from "../types.js";

export interface StoreRepository {
  listStores(): Promise<Store[]>;
  /** Resolves if the database answers, rejects otherwise. */
  ping(): Promise<void>;
}

interface StoreRow {
  id: number;
  name: string;
  city: string;
  address: string;
  opening_hours: string;
}

export class PgStoreRepository implements StoreRepository {
  constructor(private readonly pool: pg.Pool) {}

  async listStores(): Promise<Store[]> {
    const { rows } = await this.pool.query<StoreRow>(
      "SELECT id, name, city, address, opening_hours FROM stores ORDER BY city",
    );

    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      city: row.city,
      address: row.address,
      openingHours: row.opening_hours,
    }));
  }

  async ping(): Promise<void> {
    await this.pool.query("SELECT 1");
  }
}
