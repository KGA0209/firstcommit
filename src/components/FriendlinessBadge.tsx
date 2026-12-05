"use client";

// Repo Friendliness Score badge.
//   <FriendlinessBadge repo="owner/name" />              → "82 · Very friendly" pill
//   <FriendlinessBadge repo="owner/name" variant="dot" /> → tiny colored dot (issue rows)
// Hover, focus or click it to see the breakdown in plain English.
// The popover uses "position: fixed", so cards and lists never cut it off.

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { Panel } from "@/components/ui";
import { useRepoHealth } from "@/lib/useRepoHealth";
import type { Friendliness, FriendlinessTone, RepoHealth } from "@/lib/friendliness";

const WIDTH = 300;

function checkedWhen(iso: string) {
  const hours = Math.floor((Date.now() - new Date(iso).getTime()) / 3600000);
  return hours < 1 ? "just now" : hours < 24 ? `${hours}h ago` : `${Math.floor(hours / 24)}d ago`;
}

const PILL: Record<FriendlinessTone, string> = {
  ok: "bg-ok-soft text-ok-text",
  med: "bg-med-soft text-med",
  hard: "bg-hard-soft text-hard",
  unknown: "bg-surface-2 text-muted",
};
const DOT: Record<FriendlinessTone, string> = {
  ok: "bg-ok",
  med: "bg-med",
  hard: "bg-hard",
  unknown: "bg-border",
};
const TEXT: Record<FriendlinessTone, string> = {
  ok: "text-ok-text",
  med: "text-med",
  hard: "text-hard",
  unknown: "text-muted",
};

export function FriendlinessBadge({ repo, variant = "badge", className = "" }: { repo: string; variant?: "badge" | "dot"; className?: string }) {
  const f = useRepoHealth([repo]);
  const score = f.get(repo);
  const health = f.health(repo);
  const ref = useRef<HTMLButtonElement>(null);
  const popId = useId();
  const [open, setOpen] = useState<{ left: number; top: number; below: boolean; pinned: boolean } | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Close on scroll, Escape or a click somewhere else
  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(null);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!ref.current?.contains(t) && !document.getElementById(popId)?.contains(t)) close();
    };
    window.addEventListener("scroll", close, { passive: true, once: true });
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("scroll", close);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open, popId]);

  // Loading: a small skeleton (badge) or a blinking dot (rows)
  if (!score) {
    return variant === "dot" ? (
      <span className={`fc-blink inline-block size-2 rounded-full bg-border align-middle ${className}`} aria-label="Checking repo friendliness" role="img" />
    ) : (
      <span className={`skeleton inline-block h-6 w-28 rounded-full align-middle ${className}`} aria-label="Checking repo friendliness" role="img" />
    );
  }

  function show(pinned: boolean) {
    clearTimeout(closeTimer.current);
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    const left = Math.min(Math.max(8, r.left + r.width / 2 - WIDTH / 2), window.innerWidth - WIDTH - 8);
    // Open on the side with more room (the popover is about 340px tall)
    const below = window.innerHeight - r.bottom >= 350 || window.innerHeight - r.bottom > r.top;
    setOpen({ left, top: below ? r.bottom + 8 : r.top - 8, below, pinned });
  }
  const hideSoon = () => {
    if (open?.pinned) return;
    closeTimer.current = setTimeout(() => setOpen(null), 150);
  };

  const name = score.score === null ? "Friendliness score unavailable" : `Friendliness ${score.score} out of 100, ${score.label}`;

  return (
    <>
      <button
        ref={ref}
        type="button"
        aria-label={`${name}. Show details`}
        aria-expanded={Boolean(open)}
        aria-controls={open ? popId : undefined}
        onMouseEnter={() => !open && show(false)}
        onMouseLeave={hideSoon}
        onFocus={() => !open && show(false)}
        onBlur={hideSoon}
        onClick={() => (open?.pinned ? setOpen(null) : show(true))}
        className={
          variant === "dot"
            ? `relative z-10 inline-grid size-4 cursor-pointer place-items-center rounded-full align-middle ${className}`
            : `inline-flex h-6 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-xs font-semibold ${PILL[score.tone]} ${className}`
        }
      >
        {variant === "dot" ? (
          <span className={`size-2 rounded-full ${DOT[score.tone]}`} aria-hidden="true" />
        ) : score.score === null ? (
          "Score unavailable"
        ) : (
          <>
            <span className="font-mono font-bold">{score.score}</span>
            <span aria-hidden="true">·</span> {score.label}
          </>
        )}
      </button>
      {open && (
        <span
          id={popId}
          role="dialog"
          aria-label={`Friendliness of ${repo}`}
          onMouseEnter={() => clearTimeout(closeTimer.current)}
          onMouseLeave={hideSoon}
          className="fixed z-[80] block rounded-xl border border-border bg-surface p-4 text-left text-[13px] font-normal normal-case leading-relaxed tracking-normal text-ink shadow-xl"
          style={{ left: open.left, top: open.top, width: WIDTH, transform: open.below ? undefined : "translateY(-100%)" }}
        >
          <Breakdown repo={repo} score={score} health={health} />
        </span>
      )}
    </>
  );
}

/** The plain-English breakdown inside the popover (spans only: it can sit inside a <p>). */
function Breakdown({ repo, score, health }: { repo: string; score: Friendliness; health?: RepoHealth }) {
  return (
    <>
      <span className="flex items-baseline justify-between gap-3">
        <span className="fc-label">Friendliness</span>
        <span className="truncate font-mono text-[11px] text-muted">{repo}</span>
      </span>
      <span className="mt-1.5 flex items-baseline gap-2">
        {score.score !== null && (
          <span className="font-mono text-2xl font-extrabold leading-none">
            {score.score}
            <span className="text-sm font-bold text-muted">/100</span>
          </span>
        )}
        <span className={`font-semibold ${TEXT[score.tone]}`}>{score.label}</span>
      </span>
      <span className="mt-3 block space-y-1.5">
        {score.lines.map((line) => (
          <span key={line.text} className="flex gap-2">
            <span
              className={`w-3 shrink-0 text-center font-bold ${line.good === true ? "text-ok-text" : line.good === false ? "text-hard" : "text-muted"}`}
              aria-label={line.good === true ? "Good:" : line.good === false ? "Watch out:" : "Unknown:"}
            >
              {line.good === true ? "✓" : line.good === false ? "–" : "?"}
            </span>
            <span className={line.good === null ? "text-muted" : ""}>{line.text}</span>
          </span>
        ))}
      </span>
      <span className="mt-3 block border-t border-border pt-2.5 font-semibold">{score.verdict}</span>
      <span className="mt-1.5 flex items-center justify-between gap-2 text-[11.5px] text-muted">
        <span>{health?.source === "saved" ? "Saved example data" : health ? `GitHub data, checked ${checkedWhen(health.checkedAt)}` : ""}</span>
        <Link href="/learn#friendliness-score-card" className="font-medium text-brand-text hover:underline">
          How it works
        </Link>
      </span>
    </>
  );
}

/** Sidebar panel on the issue page: the badge + a one-line verdict. */
export function FriendlinessPanel({ repo }: { repo: string }) {
  const score = useRepoHealth([repo]).get(repo);
  return (
    <Panel title="Repo friendliness">
      <FriendlinessBadge repo={repo} />
      <p className="mt-2 text-[13px] leading-relaxed text-muted">
        {score ? `${score.verdict} Tap the badge to see why.` : "Checking how this repo treats first-time contributors…"}
      </p>
    </Panel>
  );
}
