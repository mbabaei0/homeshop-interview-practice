import pg from "pg";

/**
 * Creates a Postgres connection pool from DATABASE_URL, or returns null when
 * it isn't set (e.g. server/.env is missing). The pool connects lazily, so
 * creating it never fails – the first query does if the DB isn't running.
 */
export function createPool(connectionString = process.env.DATABASE_URL): pg.Pool | null {
  if (!connectionString) return null;

  const pool = new pg.Pool({ connectionString, max: 5, connectionTimeoutMillis: 2000 });

  // Without this, an idle client losing its connection (e.g. `docker compose down`)
  // emits an unhandled 'error' event and crashes the process.
  pool.on("error", (err) => console.error("Postgres pool error:", err.message));

  return pool;
}
