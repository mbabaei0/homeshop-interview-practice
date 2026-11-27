# BUG-106: Search race condition (stale response overwrites newer results)

> Spoiler for [TASKS.md → BUG-106](../TASKS.md).

## What's going on, in one sentence

Two search requests are in flight at the same time. The **older** one (`s`) is slower and finishes **after** the newer one (`sofa`), and `useProducts` blindly applies whichever response arrives last.

```
time ──────────────────────────────────────────────────────────────►
typed "s"   pause      "so" "sof" "sofa"
   │         │              │
   ▼ 300 ms debounce        ▼ 300 ms debounce
   GET ?search=s ─────────────────────────────────────┐  (~1200 ms, broad search)
                            GET ?search=sofa ───┐      │  (~300 ms, specific search)
                                                ▼      │
                                  setData(sofa) ✓      ▼
                                          setData(s) ✗ ← overwrites! UI shows 24 products, box says "sofa"
```

The bug: [client/src/hooks/useProducts.ts](../client/src/hooks/useProducts.ts)

```ts
useEffect(() => {
  fetchProducts({ search, category, page })
    .then((result) => setData(result))   // ← no check that this response is still the current one
    ...
}, [search, category, page]);
```

---

## How to reproduce it

The API **simulates search latency** (`server/src/services/searchLatency.ts`): `s` takes about 1.2 s and `sofa` about 0.3 s. That's realistic, because broad searches are slower, and it makes the race happen reliably on localhost.

### 1. In the UI (the way the customer did it)

1. Open http://localhost:5173 and DevTools → **Network**, filter `products`.
2. Click the search box and type **`s`**.
3. Wait about **half a second**: longer than the 300 ms debounce, so the `s` request goes out, but shorter than its ~1.2 s latency.
4. Quickly type **`ofa`**, so the box says `sofa`.
5. About a second later the list "flips" to **24 products** (lamps, beds, …) while the box still says `sofa`.

If you type `sofa` in one go, the bug doesn't happen: the debounce sends only one request. That matches the report: *"type, pause, keep typing"*.

### 2. Prove it in the Network tab

Look at the **Waterfall** column:

| Request             | Started | Finished |
| ------------------- | ------- | -------- |
| `?search=s`         | first   | **last** |
| `?search=sofa`      | second  | first    |

Two overlapping requests that finish in the wrong order: that's the signature of a race condition. Click each one and check **Preview**. The `sofa` response really does contain the right products, so the **API is correct** and the bug is in the front end.

### 3. Log it (good to do out loud in the interview)

Temporarily add to `useProducts`:

```ts
console.log("request", search);
fetchProducts({ search, category, page }).then((result) => {
  console.log("response", search, result.total);
  setData(result);
});
```

Console output:

```
request s
request sofa
response sofa 3
response s 24     ← the last one wins, and it's the wrong one
```

### Real timeline (captured while building this scenario)

```
    4ms  typed "s"
  305ms  → request  search="s"
  455ms  typed "so"
  536ms  typed "sof"
  617ms  typed "sofa"
  918ms  → request  search="sofa"
 1222ms  ← response search="sofa"
 1508ms  ← response search="s"
 1511ms  UI shows: 24 products        ← box says "sofa"
```

### Notes on reproducing

- **Chrome's network throttling ("Slow 4G") usually doesn't reproduce it.** Throttling adds the same delay to every request, so they still finish in order. You need responses that take *different* amounts of time. That's what the simulated latency provides, and what real servers do (caches, DB load, different query costs).
- To prove it's the latency causing the reorder, set `SIMULATE_LATENCY=false` in `server/.env` and restart. The bug becomes very hard to trigger on localhost, but it's still there in production.
- Background tabs slow down `setTimeout`, so do this in a visible, focused tab.

---

## How to fix it

### Option A: ignore stale responses (cleanup flag)

The cleanup function of an effect runs **before the next effect** and on unmount. Use it to mark the old request as stale:

```ts
useEffect(() => {
  let ignore = false;

  setLoading(true);
  setError(null);

  fetchProducts({ search, category, page })
    .then((result) => {
      if (!ignore) setData(result);
    })
    .catch((err: Error) => {
      if (!ignore) setError(err.message);
    })
    .finally(() => {
      if (!ignore) setLoading(false);
    });

  return () => {
    ignore = true;
  };
}, [search, category, page]);
```

Each effect run has its **own** `ignore` variable (a closure). When `search` changes from `s` to `sofa`, React runs the cleanup for `s` (`ignore = true`), so its response is dropped whenever it arrives. This is the pattern shown in the React docs ("Fetching data" in *You Might Not Need an Effect* / *Synchronizing with Effects*).

### Option B (better): cancel the request with `AbortController`

Same idea, but the old request is **actually cancelled**, so it doesn't waste bandwidth or server time:

`client/src/api.ts`

```ts
export function fetchProducts(
  filters: ProductFilters,
  { limit = 8, signal }: { limit?: number; signal?: AbortSignal } = {},
): Promise<Paginated<Product>> {
  // ...build params as before...
  return request(`/products?${params}`, { signal });
}
```

`client/src/hooks/useProducts.ts`

```ts
useEffect(() => {
  const controller = new AbortController();

  setLoading(true);
  setError(null);

  fetchProducts({ search, category, page }, { signal: controller.signal })
    .then((result) => {
      if (!controller.signal.aborted) setData(result);
    })
    .catch((err: Error) => {
      // An aborted fetch rejects with an AbortError, which is not a real error to show the user.
      if (!controller.signal.aborted) setError(err.message);
    })
    .finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });

  return () => controller.abort();
}, [search, category, page]);
```

Timeline with the fix (captured):

```
   10ms  typed "s"
  326ms  → request  search="s"
  670ms  typed "sofa"
  987ms  → request  search="sofa"
  987ms  ✕ AbortError search="s"      ← old request cancelled
 1297ms  ← response search="sofa"
          UI shows: 3 products  ✓
```

In the Network tab, the `s` request now shows as **(canceled)**.

> Why check `signal.aborted` *and* rely on abort? If the response body had already arrived just before `abort()`, the promise can still resolve. The check makes it bullet-proof. Without it, a common mistake is showing "Could not load products: The user aborted a request" on every keystroke, because the `AbortError` lands in `catch`.

### Option C: let a library handle it

TanStack Query (React Query) or SWR keys requests by their parameters and handles cancellation, de-duplication, caching and stale responses for you:

```ts
const { data, isLoading, error } = useQuery({
  queryKey: ["products", search, category, page],
  queryFn: ({ signal }) => fetchProducts({ search, category, page }, { signal }),
});
```

That's a good thing to mention in the wrap-up ("in a bigger app I'd use React Query rather than hand-written effects"), but for the interview, fix the hook directly.

### Not a fix: making the debounce longer

A longer debounce makes the race *rarer*, not impossible. Any pause longer than the debounce and shorter than the slowest response still triggers it. Say this if the candidate suggests it.

---

## A test that proves it (and guards the fix)

`client/src/hooks/useProducts.test.tsx`. It **fails** on the buggy code (`Received: "results for s"`) and **passes** with Option A or B:

```tsx
import { act, renderHook } from "@testing-library/react";
import { fetchProducts } from "../api";
import type { Paginated, Product, ProductFilters } from "../types";
import { useProducts } from "./useProducts";

vi.mock("../api", () => ({ fetchProducts: vi.fn() }));
const mockFetchProducts = vi.mocked(fetchProducts);

/** A promise we can resolve by hand, to control the order responses arrive in. */
function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((r) => (resolve = r));
  return { promise, resolve };
}

function resultFor(name: string): Paginated<Product> {
  return {
    items: [{ id: 1, name, description: "", category: "sofas", price: 100, stock: 1 }],
    page: 1,
    limit: 8,
    total: 1,
    totalPages: 1,
  };
}

it("keeps the newest search results when an older request finishes last", async () => {
  const slowFirst = deferred<Paginated<Product>>();
  const fastSecond = deferred<Paginated<Product>>();
  mockFetchProducts.mockReturnValueOnce(slowFirst.promise).mockReturnValueOnce(fastSecond.promise);

  const { result, rerender } = renderHook((filters: ProductFilters) => useProducts(filters), {
    initialProps: { search: "s", category: "", page: 1 },
  });

  rerender({ search: "sofa", category: "", page: 1 }); // user kept typing

  await act(async () => fastSecond.resolve(resultFor("results for sofa")));
  await act(async () => slowFirst.resolve(resultFor("results for s"))); // stale, arrives last

  expect(result.current.data?.items[0].name).toBe("results for sofa");
});
```

The key technique: **deferred promises** let the test decide the order responses arrive in. That turns a timing-dependent bug into a deterministic test, with no `sleep`s and no flakiness.

---

## Talking points for the wrap-up

- **Where else is this pattern?** The cart quantity input sends a PATCH on every keystroke (`useCart.updateQuantity`) and has the same race. It also needs debouncing, and ideally the server should be the source of truth (e.g. compare a version number, or send the final quantity once the user stops typing).
- **Why didn't the existing tests catch it?** There were no tests for `useProducts`, and race conditions only appear with overlapping async work, so you need to control timing (deferred promises or fake timers).
- **Why does the bug show up more on mobile?** Higher and more variable latency means more overlapping requests and more chances to finish out of order.
- **React 18+ StrictMode** runs effects twice in development (mount, cleanup, mount). A correct cleanup function (Option A or B) is exactly what makes that harmless. Without one you'd also see duplicate requests in dev.
