"use client";

import { useEffect, useState } from "react";
import { CursorDot } from "@/components/Logo";

// The hero "terminal" illustration (retro frame). The issue count is live from
// /api/stats (cached 10 min); if that fails the line just says "open issues".
export function Terminal() {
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

  return (
    <div
      className="retro-lg overflow-hidden rounded-[14px] bg-surface"
      role="img"
      aria-label="A terminal: FirstCommit finds 12 free issues that fit Level 2, explains one in simple words, and you make your first commit."
    >
      <div className="flex gap-1.5 border-b-2 border-outline bg-surface-2 px-3.5 py-2.5" aria-hidden="true">
        <i className="size-2.5 rounded-full bg-brand" />
        <i className="size-2.5 rounded-full bg-border" />
        <i className="size-2.5 rounded-full bg-border" />
      </div>
      <div className="px-[18px] pb-5 pt-[18px] font-mono text-[12.5px] font-medium leading-[1.9] sm:text-[13.5px]" aria-hidden="true">
        <p><span className="text-muted">$</span> firstcommit match --lang python</p>
        <p>
          <span className="text-muted">→</span> scanning {count !== null ? `${count.toLocaleString("en-US")} ` : ""}open issues…
        </p>
        <p><span className="text-ok-text">✓</span> 12 free issues fit <span className="text-brand-text">Level 2</span></p>
        <p><span className="text-ai-text">✦</span> explaining pandas#5821 in simple words</p>
        <p>
          <span className="text-muted">$</span> git commit -m &quot;my first fix&quot; <CursorDot className="ml-1" />
        </p>
      </div>
    </div>
  );
}
