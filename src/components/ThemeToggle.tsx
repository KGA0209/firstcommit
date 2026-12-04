"use client";

import { setTheme, useTheme, type Theme } from "@/lib/theme";

/** "Light | Dark" segmented control. */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const theme = useTheme();
  const options: Theme[] = ["light", "dark"];

  return (
    <div role="group" aria-label="Color mode" className={`flex shrink-0 overflow-hidden rounded-lg border border-border ${className}`}>
      {options.map((t) => {
        const on = theme === t;
        return (
          <button
            key={t}
            type="button"
            aria-pressed={on}
            onClick={() => setTheme(t)}
            className={`cursor-pointer px-2.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-offset-[-2px] ${
              on ? "bg-surface-2 text-ink" : "text-muted hover:text-ink"
            }`}
          >
            {t === "light" ? "Light" : "Dark"}
          </button>
        );
      })}
    </div>
  );
}
