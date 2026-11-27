import { useEffect, useState } from "react";
import { fetchCategories } from "./api";
import { CartPanel } from "./components/CartPanel";
import { Filters } from "./components/Filters";
import { Header } from "./components/Header";
import { Pagination } from "./components/Pagination";
import { ProductGrid } from "./components/ProductGrid";
import { StoreList } from "./components/StoreList";
import { useCart } from "./hooks/useCart";
import { useDebounce } from "./hooks/useDebounce";
import { useProducts } from "./hooks/useProducts";
import type { Category, CategorySummary } from "./types";
import { countCartItems } from "./utils/cart";

export function App() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<Category | "">("");
  const [page, setPage] = useState(1);
  const [categories, setCategories] = useState<CategorySummary[]>([]);

  const debouncedSearch = useDebounce(search, 300);
  const { data, loading, error } = useProducts({ search: debouncedSearch, category, page });
  const { cart, addItem, updateQuantity } = useCart();

  useEffect(() => {
    fetchCategories().then(setCategories).catch(console.error);
  }, []);

  function handleSearchChange(value: string) {
    setSearch(value);
    setPage(1);
  }

  return (
    <>
      <Header cartCount={countCartItems(cart.items)} />

      <div className="layout">
        <main className="catalogue">
          <h1>Products</h1>

          <Filters
            search={search}
            category={category}
            categories={categories}
            onSearchChange={handleSearchChange}
            onCategoryChange={setCategory}
          />

          {error && <p className="error">Could not load products: {error}</p>}

          {loading && !data ? (
            <p>Loading…</p>
          ) : data ? (
            <>
              <p className="result-count">{data.total} products</p>
              <ProductGrid products={data.items} onAddToCart={addItem} />
              <Pagination page={data.page} totalPages={data.totalPages} onPageChange={setPage} />
            </>
          ) : null}
        </main>

        <div className="sidebar">
          <CartPanel items={cart.items} onQuantityChange={updateQuantity} />
          <StoreList />
        </div>
      </div>
    </>
  );
}
