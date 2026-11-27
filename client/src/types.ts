// Mirrors server/src/types.ts – keep the two in sync when the API changes.

export type Category = "sofas" | "storage" | "lighting" | "beds" | "kitchen" | "outdoor";

export interface Product {
  id: number;
  name: string;
  description: string;
  category: Category;
  price: number;
  stock: number;
}

export interface Paginated<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface CategorySummary {
  id: Category;
  productCount: number;
}

export interface CartItem {
  productId: number;
  name: string;
  price: number;
  quantity: number;
  category: Category;
}

export interface Cart {
  items: CartItem[];
}

export interface ProductFilters {
  search: string;
  category: Category | "";
  page: number;
}

export interface Store {
  id: number;
  name: string;
  city: string;
  address: string;
  openingHours: string;
}
