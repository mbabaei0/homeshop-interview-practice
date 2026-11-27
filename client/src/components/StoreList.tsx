import { useEffect, useState } from "react";
import { fetchStores } from "../api";
import type { Store } from "../types";

/** Lists our stores. This is the only part of the UI backed by Postgres. */
export function StoreList() {
  const [stores, setStores] = useState<Store[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchStores()
      .then(setStores)
      .catch((err: Error) => setError(err.message));
  }, []);

  return (
    <section className="stores" aria-label="Our stores">
      <h2>Our stores</h2>

      {error ? (
        <p className="error">Could not load stores: {error}</p>
      ) : !stores ? (
        <p className="empty">Loading…</p>
      ) : (
        <ul className="stores__list">
          {stores.map((store) => (
            <li key={store.id}>
              <strong>{store.name}</strong>
              <div className="stores__meta">
                {store.address}, {store.city} · Open {store.openingHours}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
