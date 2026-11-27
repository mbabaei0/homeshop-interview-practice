export type Category = "sofas" | "storage" | "lighting" | "beds" | "kitchen" | "outdoor";

export interface Product {
  id: number;
  name: string;
  description: string;
  category: Category;
  /** Price in whole Swedish kronor (SEK). */
  price: number;
  /** Units available in the warehouse. */
  stock: number;
}

export interface ProductQuery {
  search?: string;
  category?: Category;
  /** 1-based page number. */
  page: number;
  limit: number;
}

export interface Paginated<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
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

export interface Store {
  id: number;
  name: string;
  city: string;
  address: string;
  openingHours: string;
}
