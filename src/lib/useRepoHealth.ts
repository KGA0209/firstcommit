"use client";

// Loads Repo Friendliness data in the browser, only for the repos a page asks for.
// - One shared store for the whole app, so a repo is fetched once per visit.
// - At most 10 requests at a time, so a long list never slows the page down.
// - If our server can't be reached, the saved example data is used (demo safety).

import { useEffect, useSyncExternalStore } from "react";
import { scoreRepo, unknownHealth, type Friendliness, type RepoHealth } from "./friendliness";
import savedHealth from "@/data/fallback-friendliness.json";

const MAX_AT_ONCE = 10;
const SAVED = savedHealth as Record<string, RepoHealth>;

const store = new Map<string, { health: RepoHealth; score: Friendliness }>(); // key: "owner/name" in lower case
const requested = new Set<string>();
const queue: string[] = [];
const listeners = new Set<() => void>();
let version = 0;
let running = 0;

const keyOf = (repo: string) => repo.toLowerCase();

function savedFor(repo: string) {
  return Object.entries(SAVED).find(([k]) => k.toLowerCase() === keyOf(repo))?.[1];
}

async function load(repo: string) {
  const [owner, name] = repo.split("/");
  let health: RepoHealth;
  try {
    const res = await fetch(`/api/repo-health?${new URLSearchParams({ owner, repo: name })}`);
    if (!res.ok) throw new Error(String(res.status));
    health = (await res.json()) as RepoHealth;
  } catch {
    health = savedFor(repo) ?? unknownHealth(repo);
  }
  store.set(keyOf(repo), { health, score: scoreRepo(health) });
  version++;
  listeners.forEach((l) => l());
}

function runQueue() {
  while (running < MAX_AT_ONCE && queue.length) {
    const repo = queue.shift()!;
    running++;
    load(repo).finally(() => {
      running--;
      runQueue();
    });
  }
}

/** Ask for these repos ("owner/name"). Already loaded or loading ones are skipped. */
function request(repos: string[]) {
  for (const repo of repos) {
    if (!repo.includes("/") || requested.has(keyOf(repo))) continue;
    requested.add(keyOf(repo));
    queue.push(repo);
  }
  runQueue();
}

const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

/**
 * Friendliness for a list of repos.
 *   const f = useRepoHealth(["owner/name", ...]);
 *   f.get("owner/name") → Friendliness, or undefined while loading
 */
export function useRepoHealth(repos: string[]) {
  useSyncExternalStore(subscribe, () => version, () => 0); // re-render when new data arrives
  const list = [...new Set(repos)].join(",");

  useEffect(() => {
    if (list) request(list.split(","));
  }, [list]);

  return {
    get: (repo: string): Friendliness | undefined => store.get(keyOf(repo))?.score,
    health: (repo: string): RepoHealth | undefined => store.get(keyOf(repo))?.health,
    pending: repos.some((r) => !store.has(keyOf(r))),
  };
}
