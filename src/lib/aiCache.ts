"use client";

// Remembers AI answers in the browser for 24 hours, so reloading a page
// (or restarting the server) doesn't spend the free AI quota again.
// Plain localStorage with try/catch: if storage is blocked we simply don't cache.

const KEY = "fc_ai_cache";
const DAY = 24 * 60 * 60 * 1000;
const MAX_ENTRIES = 120;

type Store = Record<string, { v: unknown; t: number }>;

function read(): Store {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}") as Store;
  } catch {
    return {};
  }
}

export function getAiCache<T>(key: string): T | undefined {
  const hit = read()[key];
  return hit && Date.now() - hit.t < DAY ? (hit.v as T) : undefined;
}

export function setAiCache(key: string, value: unknown) {
  try {
    const store = read();
    store[key] = { v: value, t: Date.now() };
    // keep only the newest entries
    const newest = Object.entries(store)
      .filter(([, e]) => Date.now() - e.t < DAY)
      .sort((a, b) => b[1].t - a[1].t)
      .slice(0, MAX_ENTRIES);
    localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(newest)));
  } catch {
    // storage full or blocked: skip caching
  }
}
