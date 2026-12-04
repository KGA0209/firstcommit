"use client";

// Small wrapper around localStorage.
// Every read and write is inside try/catch, so the app never crashes
// if storage is blocked (private mode, full disk, etc).

import { useSyncExternalStore } from "react";

export const KEYS = {
  profile: "fc_profile",
  savedIssues: "fc_saved_issues",
  theme: "fc_theme",
  issueFilters: "fc_issue_filters", // last filters used on /issues (so they are remembered)
} as const;

const CHANGE_EVENT = "fc-storage-change";

function readRaw(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function readJSON<T>(key: string, fallback: T): T {
  const raw = readRaw(key);
  if (raw === null) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeJSON(key: string, value: unknown): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new Event(CHANGE_EVENT));
    return true;
  } catch {
    return false;
  }
}

export function removeKey(key: string) {
  try {
    window.localStorage.removeItem(key);
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch {
    // ignore
  }
}

// --- React hook -------------------------------------------------------------
// useStored(key, fallback) re-renders the component whenever the value changes
// (in this tab or another tab). On the server it returns `undefined`,
// which means "not loaded yet" — use that to show a skeleton.

function subscribe(callback: () => void) {
  window.addEventListener(CHANGE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(CHANGE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

// React needs the same object back if nothing changed, so we cache the parsed value.
const parsedCache = new Map<string, { raw: string | null; value: unknown }>();

function getSnapshot<T>(key: string, fallback: T): T {
  const raw = readRaw(key);
  const cached = parsedCache.get(key);
  if (cached && cached.raw === raw) return cached.value as T;
  let value: T = fallback;
  if (raw !== null) {
    try {
      value = JSON.parse(raw) as T;
    } catch {
      value = fallback;
    }
  }
  parsedCache.set(key, { raw, value });
  return value;
}

export function useStored<T>(key: string, fallback: T): T | undefined {
  return useSyncExternalStore(
    subscribe,
    () => getSnapshot(key, fallback),
    () => undefined,
  );
}
