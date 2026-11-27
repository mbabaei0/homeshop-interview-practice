# HomeShop

A small furniture web shop: a product catalogue with search, category filter and pagination, plus a shopping cart.

> This is a **practice repo** for a 90-minute live-coding interview (junior full-stack, React + Node + TypeScript).
> Start with [solutions/PRACTICE_GUIDE.md](solutions/PRACTICE_GUIDE.md), then open [TASKS.md](TASKS.md).
> Don't open the other files in `solutions/` until you've had a go.

## Requirements

- Node.js **22.13 or later** (`node -v`)
- npm (comes with Node)
- Git
- Docker with Compose v2 (`docker compose version`), e.g. Docker Desktop. Only the database runs in Docker

## Getting started

**1. Start the infrastructure (Postgres in Docker)**

```bash
docker compose up -d
```

```bash
docker compose ps        # wait until STATUS says "healthy"
```

On first start, the SQL files in `db/init/` create and seed the database.

**2. Configure the API's environment**

```bash
cp server/.env.example server/.env
```

**3. Install and run the app** (on your machine, not in Docker)

```bash
npm install     # installs both workspaces (server + client)
npm run dev     # starts the API on :3001 and the web app on :5173
```

Open http://localhost:5173. To check the API can reach the database:

```bash
curl http://localhost:3001/api/health    # {"status":"ok","database":"up"}
```

| Infra command              | What it does                                              |
| -------------------------- | --------------------------------------------------------- |
| `docker compose up -d`     | Start Postgres in the background                          |
| `docker compose ps`        | Show container status / health                            |
| `docker compose logs -f db`| Follow database logs                                      |
| `docker compose exec db psql -U homeshop` | Open a SQL shell (`\dt`, `SELECT * FROM stores;`) |
| `docker compose down`      | Stop (data kept in the `db-data` volume)                  |
| `docker compose down -v`   | Stop **and delete data**. The seed runs again on next `up` |

| Command             | What it does                                 |
| ------------------- | -------------------------------------------- |
| `npm run dev`       | API (tsx watch) + client (Vite) with reload  |
| `npm test`          | Runs server and client tests (Vitest), no Docker needed |
| `npm run typecheck` | Runs `tsc` on both workspaces                |
| `npm run build`     | Production build of both workspaces          |

You can also run a single workspace, e.g. `npm run dev -w server` or `npm run test:watch -w client`.

## Project layout

```
.
├── compose.yaml               local infrastructure: Postgres
├── db/init/                   SQL run on the DB's first start (schema + seed)
├── server/                    Express 5 + TypeScript API
│   ├── src/
│   │   ├── index.ts           loads .env, starts the HTTP server
│   │   ├── db.ts              Postgres connection pool (DATABASE_URL)
│   │   ├── app.ts             builds the Express app (used by tests too)
│   │   ├── types.ts           shared domain types
│   │   ├── validation.ts      query/body parsing helpers
│   │   ├── data/products.ts   seed data (in memory)
│   │   ├── routes/            HTTP layer: products, categories, cart, stores
│   │   ├── services/          business logic: productService, CartStore, storeRepository
│   │   └── middleware/        HttpError + error handler
│   ├── .env.example           copy to .env
│   └── test/                  supertest API tests
│
└── client/                    React 19 + Vite + TypeScript
    └── src/
        ├── App.tsx            page state (filters, page) + layout
        ├── api.ts             fetch wrapper for the API
        ├── types.ts           mirrors server types
        ├── hooks/             useProducts, useCart, useDebounce
        ├── components/        Header, Filters, ProductGrid, ProductCard, Pagination, CartPanel, StoreList
        └── utils/             cart maths, price formatting
```

In development there are three processes:

| What                | Address                 | Started by                 |
| ------------------- | ----------------------- | -------------------------- |
| Web app (Vite)      | http://localhost:5173   | `npm run dev -w client`    |
| API (Express)       | http://localhost:3001   | `npm run dev -w server`    |
| Postgres (Docker)   | localhost:5432          | `docker compose up -d`     |

The client calls the API with relative URLs (`/api/...`, see `client/src/api.ts`).
The API port can be changed with the `API_PORT` environment variable.

## API

Products and the cart are held in memory and **reset when the server restarts**. There is one shared cart, with no users or sessions.
Stores are the only data read from Postgres.

| Method | Path                          | Body                       | Notes                                     |
| ------ | ----------------------------- | -------------------------- | ----------------------------------------- |
| GET    | `/api/health`                 |                            | `{ status, database: "up" \| "down" \| "not configured" }` |
| GET    | `/api/products`               |                            | `?search=&category=&page=1&limit=8`       |
| GET    | `/api/products/:id`           |                            |                                           |
| GET    | `/api/categories`             |                            | `[{ id, productCount }]`                  |
| GET    | `/api/stores`                 |                            | from Postgres; `503` if the DB is unreachable |
| GET    | `/api/cart`                   |                            | `{ items: CartItem[] }`                   |
| POST   | `/api/cart/items`             | `{ productId, quantity? }` | adds to the existing quantity             |
| PATCH  | `/api/cart/items/:productId`  | `{ quantity }`             | sets quantity; `0` removes the item       |
| DELETE | `/api/cart/items/:productId`  |                            |                                           |
| DELETE | `/api/cart`                   |                            | empties the cart                          |

Errors come back as `{ "error": "message" }` with a 4xx/5xx status.

To behave like production, the API **simulates search latency**: broad (short) search terms respond more slowly than specific ones, for example `s` takes about 1.2 s and `sofa` about 0.3 s (`server/src/services/searchLatency.ts`). Turn it off with `SIMULATE_LATENCY=false` in `server/.env`. It's always off in tests.

Try it from a terminal:

```bash
curl "http://localhost:3001/api/products?search=lamp&page=1"
```

```bash
curl -X POST http://localhost:3001/api/cart/items -H "Content-Type: application/json" -d '{"productId": 6, "quantity": 2}'
```
