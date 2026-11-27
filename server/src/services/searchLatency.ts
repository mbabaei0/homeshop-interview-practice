/**
 * Simulates the latency of a real search backend, so the app behaves on
 * localhost the way it does in production.
 *
 * Broad queries (short search terms) match more documents and take longer to
 * answer than specific ones:
 *
 *   ""      -> no delay (plain listing, no search)
 *   "s"     -> ~1200 ms
 *   "so"    -> ~900 ms
 *   "sof"   -> ~600 ms
 *   "sofa"  -> ~300 ms
 *   longer  -> ~150 ms
 *
 * Disabled in tests (NODE_ENV=test) and when SIMULATE_LATENCY=false.
 */
export function searchLatencyMs(search: string | undefined): number {
  const term = search?.trim() ?? "";
  if (term.length === 0) return 0;
  return Math.max(150, 1500 - term.length * 300);
}

export function isLatencySimulationEnabled(env = process.env): boolean {
  return env.NODE_ENV !== "test" && env.SIMULATE_LATENCY !== "false";
}

export function simulateSearchLatency(search: string | undefined): Promise<void> {
  if (!isLatencySimulationEnabled()) return Promise.resolve();
  const ms = searchLatencyMs(search);
  return new Promise((resolve) => setTimeout(resolve, ms));
}
