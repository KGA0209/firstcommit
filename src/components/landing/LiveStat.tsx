"use client";

import { useEffect, useState } from "react";

// "X open beginner issues on GitHub right now". Hidden if the call fails.
export function LiveStat() {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/stats")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!cancelled && d && typeof d.totalCount === "number") setCount(d.totalCount);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  if (count === null) return null;

  return (
    <div className="animate-page border-y border-border bg-surface/60">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-3 gap-y-1 px-4 py-4 text-sm sm:px-6">
        <span className="relative flex size-2">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-60" />
          <span className="relative inline-flex size-2 rounded-full bg-primary" />
        </span>
        <span className="font-mono text-base font-semibold text-fg tabular-nums">
          {count.toLocaleString("en-US")}
        </span>
        <span className="text-muted">open, unassigned beginner issues on GitHub right now</span>
      </div>
    </div>
  );
}
