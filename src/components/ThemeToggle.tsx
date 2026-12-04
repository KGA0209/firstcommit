"use client";

import { Moon, Sun } from "lucide-react";
import { KEYS, useStored, writeJSON } from "@/lib/storage";

export function ThemeToggle() {
  const theme = useStored<"dark" | "light">(KEYS.theme, "dark");
  const isLight = theme === "light";

  function toggle() {
    const next = isLight ? "dark" : "light";
    document.documentElement.classList.toggle("light", next === "light");
    writeJSON(KEYS.theme, next);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isLight ? "Switch to dark mode" : "Switch to light mode"}
      className="grid size-9 place-items-center rounded-lg text-muted transition-colors hover:bg-surface-2 hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      {theme === undefined ? <span className="size-4" /> : isLight ? <Moon className="size-4" /> : <Sun className="size-4" />}
    </button>
  );
}
