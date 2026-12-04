"use client";

// Light (Oat) / Dark (Roast) mode.
// - The mode lives on <html data-theme="light|dark">.
// - Default = the system setting. A choice made in the toggle is saved in localStorage.
// - layout.tsx runs THEME_SCRIPT before the first paint, so there is no flash.

import { useSyncExternalStore } from "react";
import { KEYS, writeJSON } from "./storage";

export type Theme = "light" | "dark";


function current(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

export function setTheme(theme: Theme) {
  const html = document.documentElement;
  // Colors cross-fade for 200ms (see .theme-fade in globals.css)
  html.classList.add("theme-fade");
  html.dataset.theme = theme;
  writeJSON(KEYS.theme, theme);
  window.setTimeout(() => html.classList.remove("theme-fade"), 260);
}

export function toggleTheme() {
  setTheme(current() === "dark" ? "light" : "dark");
}

// Re-render when the data-theme attribute changes (toggle, command palette, other tabs).
function subscribe(callback: () => void) {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

/** undefined on the server, then "light" or "dark". */
export function useTheme(): Theme | undefined {
  return useSyncExternalStore(subscribe, current, () => undefined);
}
