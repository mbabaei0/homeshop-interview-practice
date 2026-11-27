# HomeShop

A small furniture web shop: a product catalogue with search, category filter and pagination, plus a shopping cart.

> This is a **practice repo** for a 90-minute live-coding interview (junior full-stack, React + Node + TypeScript).
> Start with [PRACTICE_GUIDE.md](PRACTICE_GUIDE.md), then open [TASKS.md](TASKS.md).
> Don't open `solutions/` until you've had a go.

## Requirements

- Node.js **22.13 or later** (`node -v`)
- npm (comes with Node)
- Git

## Getting started

```bash
npm install     # installs both workspaces (server + client)
npm run dev     # starts the API on :3001 and the web app on :5173
```

Open http://localhost:5173.

| Command             | What it does                                 |
| ------------------- | -------------------------------------------- |
| `npm run dev`       | API (tsx watch) + client (Vite) with reload  |
| `npm test`          | Runs server and client tests (Vitest)        |
| `npm run typecheck` | Runs `tsc` on both workspaces                |
| `npm run build`     | Production build of both workspaces          |

You can also run a single workspace, e.g. `npm run dev -w server` or `npm run test:watch -w client`.

## Project layout

```
.
├── server/                    Express 5 + TypeScript API
│   ├── src/
│   │   ├── index.ts           starts the HTTP server
│   │   ├── app.ts             builds the Express app (used by tests too)
│   │   ├── types.ts           shared domain types
│   │   ├── validation.ts      query/body parsing helpers
│   │   ├── data/products.ts   seed data (in memory)
│   │   ├── routes/            HTTP layer: products, categories, cart
│   │   ├── services/          business logic: productService, CartStore
│   │   └── middleware/        HttpError + error handler
│   └── test/                  supertest API tests
│
└── client/                    React 19 + Vite + TypeScript
    └── src/
        ├── App.tsx            page state (filters, page) + layout
        ├── api.ts             fetch wrapper for the API
        ├── types.ts           mirrors server types
        ├── hooks/             useProducts, useCart, useDebounce
        ├── components/        Header, Filters, ProductGrid, ProductCard, Pagination, CartPanel
        └── utils/             cart maths, price formatting
```

In development there are two servers:

| What           | URL                     | Started by                 |
| -------------- | ----------------------- | -------------------------- |
| Web app (Vite) | http://localhost:5173   | `npm run dev -w client`    |
| API (Express)  | http://localhost:3001   | `npm run dev -w server`    |

The client calls the API with relative URLs (`/api/...`, see `client/src/api.ts`).
The API port can be changed with the `API_PORT` environment variable.

## API

All data is held in memory and **resets when the server restarts**. There is one shared cart, with no users or sessions.

| Method | Path                          | Body                       | Notes                                     |
| ------ | ----------------------------- | -------------------------- | ----------------------------------------- |
| GET    | `/api/health`                 |                            |                                           |
| GET    | `/api/products`               |                            | `?search=&category=&page=1&limit=8`       |
| GET    | `/api/products/:id`           |                            |                                           |
| GET    | `/api/categories`             |                            | `[{ id, productCount }]`                  |
| GET    | `/api/cart`                   |                            | `{ items: CartItem[] }`                   |
| POST   | `/api/cart/items`             | `{ productId, quantity? }` | adds to the existing quantity             |
| PATCH  | `/api/cart/items/:productId`  | `{ quantity }`             | sets quantity; `0` removes the item       |
| DELETE | `/api/cart/items/:productId`  |                            |                                           |
| DELETE | `/api/cart`                   |                            | empties the cart                          |

Errors come back as `{ "error": "message" }` with a 4xx/5xx status.

Try it from a terminal:

```bash
curl "http://localhost:3001/api/products?search=lamp&page=1"
```

```bash
curl -X POST http://localhost:3001/api/cart/items -H "Content-Type: application/json" -d '{"productId": 6, "quantity": 2}'
```
