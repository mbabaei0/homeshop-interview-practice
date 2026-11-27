# Interviewer notes / solutions

> Spoilers. Only read after attempting [TASKS.md](../TASKS.md).

## Bug summary

| Bug     | Layer    | File                                         | Root cause                                         |
| ------- | -------- | -------------------------------------------- | -------------------------------------------------- |
| SETUP-1 | Dev config | `client/vite.config.ts`                   | No dev proxy: `/api/*` hits Vite and returns `index.html` ([full write-up](SETUP-1_PROXY.md)) |
| SETUP-2 | Infra    | `compose.yaml`, `server/.env.example`        | Not a bug: run `docker compose up -d` and create `server/.env` ([full write-up](SETUP-2_INFRA.md)) |
| BUG-101 | Backend  | `server/src/services/productService.ts`      | 1-based `page` used as a 0-based index             |
| BUG-102 | Backend  | `server/src/services/productService.ts`      | Case-sensitive `includes`                          |
| BUG-103 | Backend (+ frontend UX) | `server/src/services/cartStore.ts`, `client/src/hooks/useCart.ts` | `>=` instead of `>` in stock check; UI swallows the 409 |
| BUG-104 | Frontend | `client/src/utils/cart.ts`                   | Total ignores `quantity`                           |
| BUG-105 | Frontend | `client/src/App.tsx`                         | Category change doesn't reset `page` to 1          |
| BUG-106 | Frontend | `client/src/hooks/useProducts.ts`            | Race condition: a slower, older response overwrites a newer one ([full write-up](BUG-106_RACE_CONDITION.md)) |

Why these are good interview bugs: **the existing tests all pass.** Each bug sits just outside what the tests cover, so the candidate has to write the test that catches it.

---

### BUG-101: Pagination off-by-one

```ts
// productService.ts
const start = query.page * query.limit;        // page=1 → start=8 (skips first 8!)
const start = (query.page - 1) * query.limit;  // fix
```

**How to find it:** Network tab shows `?search=SOLVIK&page=1` returning `total: 2, items: []`. So it's backend. Read `listProducts`.
**Test to add:**
```ts
it("returns the first products on page 1", async () => {
  const res = await request(app).get("/api/products?page=1");
  expect(res.body.items[0].id).toBe(1);
});
it("returns the remainder on the last page", async () => {
  const res = await request(app).get("/api/products?page=4");
  expect(res.body.items).toHaveLength(2); // 26 products, 8 per page
});
```
Why the existing test passed: page 1 still returned 8 items, just the wrong 8.

### BUG-102: Case-sensitive search

```ts
const term = query.search.trim().toLowerCase();
result = result.filter(
  (p) => p.name.toLowerCase().includes(term) || p.description.toLowerCase().includes(term),
);
```
Bonus: candidate mentions `localeCompare` or `toLocaleLowerCase("sv-SE")` because of Å/Ä/Ö, or trims empty searches.

### BUG-103: Can't buy the last item

```ts
if (newQuantity >= product.stock)  // bug: rejects buying exactly the stock amount
if (newQuantity > product.stock)   // fix (matches updateItem, which is already correct)
```
**Investigation path (good signal):** UI does nothing → Console shows "Failed to add to cart" / Network shows `409 Not enough stock` → read `cartStore.addItem` → notice it differs from `updateItem`.
**Second half (strong candidates):** `useCart` only `console.error`s, so the user gets no feedback. Suggest an `error` state in `useCart`, shown in the UI.
**Test:** `POST {productId: 8, quantity: 1}` (KUBEN, stock 1) → expect 201.

### BUG-104: Cart total ignores quantity

```ts
return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
```
**Test:** the existing test uses quantity 1 everywhere, which is why it passed. Add one with `quantity: 3`.
Follow-up talking point: should the server calculate totals? (Yes in a real shop: never trust client prices.)

### BUG-105: Page not reset on category change

`handleSearchChange` resets the page but the category select calls `setCategory` directly.
```tsx
function handleCategoryChange(value: Category | "") {
  setCategory(value);
  setPage(1);
}
```
Repro (after fixing BUG-101): page 3 of all products → pick Lighting (4 items, 1 page) → request `?category=lighting&page=3` → empty, and `<Pagination>` hides itself because `totalPages` is 1.
Alternative or defensive fixes worth discussing: the server clamps `page` to `totalPages`, or the client resets the page whenever any filter changes (a single `filters` object, or `useReducer`).

---

## Features: reference solutions

### FEAT-1: Remove button
1. `api.ts`: `removeCartItem(productId)` → `DELETE /cart/items/:id`
2. `useCart.ts`: `removeItem` callback, same shape as `updateQuantity`
3. `CartPanel.tsx`: new prop `onRemove`, `<button aria-label={`Remove ${item.name}`}>`
4. `App.tsx`: wire it up
Signal: follows existing patterns rather than inventing new ones. Good accessible label. Checks that the badge and total update.

### FEAT-2: Sort by price
Server:
```ts
// types.ts
export type SortOption = "price_asc" | "price_desc";
// ProductQuery: sort?: SortOption

// productService.ts, after filtering, before slicing:
if (query.sort) {
  result = [...result].sort((a, b) =>            // copy! .sort() mutates the seed array
    query.sort === "price_asc" ? a.price - b.price : b.price - a.price,
  );
}
```
Route: validate `req.query.sort` and return 400 if it's unknown.
Client: add `sort` to `ProductFilters`, `fetchProducts` and `useProducts` deps, plus a `<select>` in `Filters`. Reset page to 1.
**Classic trap:** `result.sort(...)` without copying, when no filter was applied, sorts the shared `products` array in place. After that the "default" order is permanently changed until the server restarts. Great discussion point if they hit it.

---

## Other things a candidate might notice (bonus points)

- Clearing a quantity input sends `Number("") === 0` → item silently removed while typing.
- Typing a quantity above stock silently fails (409 swallowed) and the input snaps back.
- Client and server `types.ts` are duplicated: suggest a shared package or generated types.
- One global cart shared by everyone: no sessions.
- The cart quantity input has the same race as BUG-106: every keystroke sends a PATCH, and responses can apply out of order.
- No loading indicator when changing pages (only on first load).
- Category labels and icons are hard-coded in the client and can drift from the server's list.

## Scoring rubric (rough)

| Area                    | Weak                         | Strong                                                           |
| ----------------------- | ---------------------------- | ---------------------------------------------------------------- |
| Orientation             | Edits code immediately       | Reads README/scripts, runs app + tests, traces a request          |
| Debugging               | Guesses, changes random code | Reproduces, uses Network tab to pick a layer, narrows down        |
| Verification            | "Should work now"            | Adds or adjusts a test, re-checks the UI, runs the full suite     |
| Communication           | Silent                       | Thinks aloud, asks clarifying questions, states assumptions       |
| Code quality            | Hacks around the issue       | Small focused change, follows existing patterns                   |
| Wrap-up                 | Can't explain the change     | Explains trade-offs, lists sensible next steps                    |
