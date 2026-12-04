"use client";

// Remembers the issue feed the student last looked at (in memory + this browser tab),
// so the sidebar can show a counter and the ⌘K search can find those issues and repos.

import { useSyncExternalStore } from "react";
import type { FeedIssue } from "./types";

export interface FeedSnapshot {
  count: number;
  issues: Pick<FeedIssue, "key" | "owner" | "repo" | "number" | "title">[];
}

const SESSION_KEY = "fc_feed_snapshot";
const EMPTY: FeedSnapshot = { count: -1, issues: [] };
let snapshot: FeedSnapshot | null = null;
const listeners = new Set<() => void>();

function load(): FeedSnapshot {
  if (snapshot) return snapshot;
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    snapshot = raw ? (JSON.parse(raw) as FeedSnapshot) : EMPTY;
  } catch {
    snapshot = EMPTY;
  }
  return snapshot;
}

export function publishFeed(count: number, issues: FeedIssue[]) {
  const prev = load();
  const slim = issues.slice(0, 60).map(({ key, owner, repo, number, title }) => ({ key, owner, repo, number, title }));
  if (prev.count === count && prev.issues.length === slim.length && prev.issues[0]?.key === slim[0]?.key) return;
  snapshot = { count, issues: slim };
  try {
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(snapshot));
  } catch {
    // ignore
  }
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function useFeedSnapshot(): FeedSnapshot {
  return useSyncExternalStore(subscribe, load, () => EMPTY);
}
