import type { Cart, CategorySummary, Paginated, Product, ProductFilters, Store } from "./types";

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new ApiError(res.status, body?.error ?? `Request failed with ${res.status}`);
  }

  return (await res.json()) as T;
}

export function fetchProducts(filters: ProductFilters, limit = 8): Promise<Paginated<Product>> {
  const params = new URLSearchParams({ page: String(filters.page), limit: String(limit) });
  if (filters.search) params.set("search", filters.search);
  if (filters.category) params.set("category", filters.category);

  return request(`/products?${params}`);
}

export function fetchCategories(): Promise<CategorySummary[]> {
  return request("/categories");
}

export function fetchStores(): Promise<Store[]> {
  return request("/stores");
}

export function fetchCart(): Promise<Cart> {
  return request("/cart");
}

export function addToCart(productId: number, quantity = 1): Promise<Cart> {
  return request("/cart/items", {
    method: "POST",
    body: JSON.stringify({ productId, quantity }),
  });
}

export function updateCartItem(productId: number, quantity: number): Promise<Cart> {
  return request(`/cart/items/${productId}`, {
    method: "PATCH",
    body: JSON.stringify({ quantity }),
  });
}
