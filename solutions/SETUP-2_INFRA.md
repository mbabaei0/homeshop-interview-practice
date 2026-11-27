# SETUP-2: Running the infrastructure with Docker Compose

> Spoiler for [TASKS.md → SETUP-2](../TASKS.md).

## The happy path

```bash
docker compose up -d                       # start Postgres in the background
docker compose ps                          # wait for "healthy"
cp server/.env.example server/.env         # tell the API where the DB is
npm run dev                                # (restart it if it was already running)
curl http://localhost:3001/api/health      # {"status":"ok","database":"up"}
```

The "Our stores" box now lists 4 stores.

## What runs where (be ready to draw this)

```
┌──────────────── your machine ────────────────┐
│                                               │
│  Browser ──► Vite :5173 ──proxy──► API :3001 ─┼──┐
│                                               │  │ DATABASE_URL=
│  ┌──────────── Docker ──────────────┐         │  │ postgres://homeshop:homeshop@localhost:5432/homeshop
│  │  homeshop-db (postgres:17)       │ ◄───────┼──┘
│  │  container port 5432 ──► host port 5432    │
│  │  volume db-data  (the data)      │         │
│  │  ./db/init/*.sql (first-run seed)│         │
│  └──────────────────────────────────┘         │
└───────────────────────────────────────────────┘
```

- **Only the database is in Docker.** The app runs with `npm run dev`, so it gets hot reload and debugging.
- **`ports: "5432:5432"`** publishes the container's port on the host. That's why the API uses `localhost:5432`. If the API itself ran inside the same compose network, it would use the service name instead: `postgres://…@db:5432/homeshop`. That is a good follow-up answer.
- **`healthcheck`** runs `pg_isready`. "Started" doesn't mean "ready to accept connections"; "healthy" does.
- **`db/init/*.sql`** is mounted into `/docker-entrypoint-initdb.d`. The official Postgres image runs these scripts **only when the data directory is empty**, i.e. on the very first start.
- **`volumes: db-data`** keeps data between `down` and `up`. `down -v` deletes it.

## How the API connects

1. `server/src/index.ts` calls `process.loadEnvFile()` (built into Node 21.7+, so no `dotenv` package needed). This loads `server/.env` into `process.env`.
2. `server/src/db.ts` creates a `pg.Pool` from `DATABASE_URL`. The pool connects **lazily**, so the server starts even if the DB is down.
3. `PgStoreRepository.listStores()` runs `SELECT … FROM stores` and maps `opening_hours` (snake_case in SQL) to `openingHours` (camelCase in the API).
4. `GET /api/stores` returns `503` with a hint if the DB is down or not configured. `GET /api/health` reports `database: "up" | "down" | "not configured"`.
5. Tests inject a fake `StoreRepository`, so `npm test` never needs Docker. Worth mentioning: this is **dependency injection**, and it's why `createApp` takes options.

## Troubleshooting (common in the interview, so talk through it)

| Symptom                                                                 | Cause                                         | Fix                                                                    |
| ----------------------------------------------------------------------- | --------------------------------------------- | ---------------------------------------------------------------------- |
| `Cannot connect to the Docker daemon`                                   | Docker Desktop not running                    | Start Docker Desktop, wait for it, retry                               |
| `Bind for 0.0.0.0:5432 failed: port is already allocated`               | A local Postgres (Homebrew, Postgres.app) or another container already uses 5432 | Stop it (`brew services stop postgresql`), **or** change the mapping to `"5433:5432"` **and** update `DATABASE_URL` to `:5433` |
| Health says `"not configured"`, stores say "DATABASE_URL is not set"    | No `server/.env`                              | `cp server/.env.example server/.env` and restart `npm run dev`         |
| Created `.env` but still "not configured"                               | Env is read once at startup; `tsx watch` restarts on code changes, not `.env` | Restart `npm run dev` |
| Health says `"down"`, `ECONNREFUSED 127.0.0.1:5432` in the API log      | Container not running or not healthy yet      | `docker compose ps`, then `docker compose logs db`                     |
| `password authentication failed for user "homeshop"`                    | Volume was created earlier with other credentials, or the URL is wrong | Check `.env`; if the credentials changed, run `docker compose down -v`, then `up -d` |
| `relation "stores" does not exist`                                      | Volume already existed, so the init scripts were skipped | `docker compose down -v && docker compose up -d` (re-seeds)            |
| Edited `db/init/001_stores.sql`, but nothing changed                    | Same reason: the init scripts run once         | `down -v` then `up -d`, or run the SQL by hand with `psql`              |

### Poking at the database directly

```bash
docker compose exec db psql -U homeshop -c "SELECT * FROM stores;"
```

Showing that you can check the data layer independently (DB → API with `curl` → UI) is exactly the "find your way around" skill they're looking for.

## Follow-up questions you might get

- *Why not run the Node app in Docker too?* You could (add an `api` service with a Dockerfile). For day-to-day dev, running Node locally gives faster reloads and easier debugging. Containers for infra and local processes for code is a very common setup.
- *Where would migrations go?* The init scripts only work for a fresh DB. A real project uses a migration tool (node-pg-migrate, Knex, Prisma, Drizzle) so schema changes apply to existing databases.
- *Are the credentials in `.env.example` a security problem?* Not for local dev-only values. Real secrets never get committed; `.env` is in `.gitignore`.
- *How would you move products into the DB?* Add a `products` table and seed, a `PgProductRepository` with the same interface as the in-memory one, and do search/filter/pagination in SQL (`ILIKE`, `LIMIT/OFFSET`, which would also fix BUG-101/102 in a different way).
