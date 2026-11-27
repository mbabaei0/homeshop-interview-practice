import { useEffect, useState } from "react";
import { fetchProducts } from "../api";
import type { Paginated, Product, ProductFilters } from "../types";

interface UseProductsResult {
  data: Paginated<Product> | null;
  loading: boolean;
  error: string | null;
}

export function useProducts({ search, category, page }: ProductFilters): UseProductsResult {
  const [data, setData] = useState<Paginated<Product> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Ignore responses that arrive after the filters have changed again.
    let cancelled = false;

    setLoading(true);
    setError(null);

    fetchProducts({ search, category, page })
      .then((result) => {
        if (!cancelled) setData(result);
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [search, category, page]);

  return { data, loading, error };
}
