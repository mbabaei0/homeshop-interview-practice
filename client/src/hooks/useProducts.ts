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
    setLoading(true);
    setError(null);

    fetchProducts({ search, category, page })
      .then((result) => setData(result))
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, [search, category, page]);

  return { data, loading, error };
}
