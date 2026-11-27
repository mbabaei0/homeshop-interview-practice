import type { Paginated, Product, ProductQuery } from "../types.js";

export function listProducts(products: Product[], query: ProductQuery): Paginated<Product> {
  let result = products;

  if (query.search) {
    const term = query.search.trim();
    result = result.filter(
      (product) => product.name.includes(term) || product.description.includes(term),
    );
  }

  if (query.category) {
    result = result.filter((product) => product.category === query.category);
  }

  const total = result.length;
  const totalPages = Math.max(1, Math.ceil(total / query.limit));
  const start = query.page * query.limit;

  return {
    items: result.slice(start, start + query.limit),
    page: query.page,
    limit: query.limit,
    total,
    totalPages,
  };
}

export function findProduct(products: Product[], id: number): Product | undefined {
  return products.find((product) => product.id === id);
}
