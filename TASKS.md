# Interview exercise: HomeShop

You won't have time to do everything. Choose what to work on, and **talk through your thinking** as you go.
We care more about *how* you investigate and check your work than about how many items you finish.

Suggested timing (55 min): one feature, then as many bug reports as you have time for.

---

## Part 0: Get it running (setup phase)

### SETUP-1: The catalogue doesn't load in development
> "I cloned the repo, ran `npm install` and `npm run dev`. Both servers start with no errors, but the page says:
> **Could not load products: Unexpected token '<', "<!doctype "... is not valid JSON**.
> If I `curl http://localhost:3001/api/products` I get JSON back fine."
>
> *Reported by: New developer on the team*

Acceptance criteria
- With `npm run dev`, the catalogue, categories and cart load at http://localhost:5173.
- The client code keeps using relative `/api/...` URLs (no hard-coded `localhost:3001` in `api.ts`).
- Be ready to explain **why** it fails, and why your fix is the right one for local development.

### SETUP-2: Run the infrastructure and connect to it
> The "Our stores" box in the sidebar is the only part of the app that reads from a real database (Postgres).
> Get the database running locally with Docker Compose and the API connected to it.

Acceptance criteria
- `docker compose ps` shows the `db` service as **healthy**.
- `curl http://localhost:3001/api/health` returns `"database": "up"`.
- The "Our stores" box lists 4 stores.
- Be ready to explain: what runs in Docker vs. on your machine, how the API finds the database, and where the store data comes from.

---

## Part 1: Feature (pick one)

### FEAT-1: Remove an item from the cart *(frontend)*

> As a customer, I want a **Remove** button next to each item in my cart so I don't have to set the quantity to 0.

Acceptance criteria
- Each cart line has a "Remove" button.
- Clicking it removes the line, and the subtotal, total and header badge update.
- The API already supports `DELETE /api/cart/items/:productId`.

### FEAT-2: Sort products by price *(full stack)*

> As a customer, I want to sort the catalogue by price (low → high, high → low) so I can find things in my budget.

Acceptance criteria
- `GET /api/products` accepts an optional `sort` query param: `price_asc` or `price_desc`.
- An unknown `sort` value returns `400`.
- Sorting works together with search, category and pagination.
- The UI has a "Sort by" dropdown next to the category filter. Changing it shows page 1.
- There is at least one automated test for the new behaviour.

---

## Part 2: Bug reports

These were reported by customers and the support team. Some are frontend bugs, some are backend bugs, and the reports don't say which.

### BUG-101: Search says there are results but shows nothing
> "I searched for SOLVIK and it said **2 products**, but the page was empty. I know you sell that sofa. My colleague says the first few products in the catalogue never show up at all, and the last page is always blank."
>
> *Reported by: Customer support*

### BUG-102: Search doesn't find things unless I type in capitals
> "Typing `hylla` finds nothing, but `HYLLA` works. Same with `lamp` vs `Lamp`, I think?"
>
> *Reported by: Customer*

### BUG-103: Can't buy the last one in stock
> "The KUBEN shelving unit says **Only 1 left**. I click *Add to cart* and nothing happens. No error, nothing in my cart. Same thing when I try to add a second KNIV knife (it says 2 left)."
>
> *Reported by: Customer*

### BUG-104: Cart total is wrong
> "I had 3 lamps in my cart and the total only charged me for one. The little number on the cart icon says 3 though."
>
> *Reported by: Finance team*

### BUG-105: Changing category shows "No products found"
> "I was on page 3 of all products, picked *Lighting* from the dropdown, and got 'No products found'. There are no page buttons either, so I'm stuck. It works if I refresh first."
>
> *Reported by: Customer*

### BUG-106: Search results don't match what I typed
> "I typed **sofa** into the search box and the page listed *everything*: lamps, bowls, beds. The count said 20-something products. The search box still says *sofa*. If I type a letter and delete it again, it fixes itself. It doesn't happen every time; it seems to happen more when I type, pause for a moment, and then keep typing."
>
> *Reported by: Customer (on a slow mobile connection)*

---

## Part 3: Wrap-up discussion (15 min)

Be ready to talk about:
- What you changed and **how you know it works** (manual check? a test?).
- Anything you noticed but didn't have time to fix.
- What you'd tackle next in this codebase, and why.
