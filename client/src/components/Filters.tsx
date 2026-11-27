import type { Category, CategorySummary } from "../types";
import { CATEGORY_LABELS } from "../utils/format";

interface FiltersProps {
  search: string;
  category: Category | "";
  categories: CategorySummary[];
  onSearchChange: (value: string) => void;
  onCategoryChange: (value: Category | "") => void;
}

export function Filters({
  search,
  category,
  categories,
  onSearchChange,
  onCategoryChange,
}: FiltersProps) {
  return (
    <div className="filters">
      <label className="field">
        <span className="field__label">Search</span>
        <input
          type="search"
          placeholder="e.g. sofa, lamp, HYLLA…"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </label>

      <label className="field">
        <span className="field__label">Category</span>
        <select
          value={category}
          onChange={(e) => onCategoryChange(e.target.value as Category | "")}
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {CATEGORY_LABELS[c.id]} ({c.productCount})
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
