// Tiny in-memory cache (a Map with expiry times).
// It lives as long as the server process. Good enough for a hackathon app.

type Entry = { value: unknown; expires: number };

// Keep the Map on globalThis so it survives hot reloads in development.
const g = globalThis as unknown as { __fcCache?: Map<string, Entry> };
const store = g.__fcCache ?? (g.__fcCache = new Map());

export const TTL = {
  search: 10 * 60 * 1000, // GitHub searches: 10 minutes
  repo: 30 * 60 * 1000, // repo / issue / user data: 30 minutes
  ai: 24 * 60 * 60 * 1000, // AI results: 24 hours
};

/** Returns the value only if it has not expired. */
export function getCache<T>(key: string): T | undefined {
  const entry = store.get(key);
  if (!entry || entry.expires < Date.now()) return undefined;
  return entry.value as T;
}

/** Returns the value even if expired (used when GitHub rate-limits us). */
export function getStale<T>(key: string): T | undefined {
  return store.get(key)?.value as T | undefined;
}

export function setCache(key: string, value: unknown, ttlMs: number) {
  store.set(key, { value, expires: Date.now() + ttlMs });
  // keep memory small
  if (store.size > 2000) {
    const oldest = store.keys().next().value;
    if (oldest) store.delete(oldest);
  }
}
