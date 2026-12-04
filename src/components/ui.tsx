// Small reusable UI pieces. Plain Tailwind, no extra libraries.

import Image from "next/image";
import { RefreshCw, Sparkles, TriangleExclamationPoint } from "lucide-react";
import { LANGUAGE_COLORS } from "@/lib/constants";
import type { Difficulty, DifficultyInfo } from "@/lib/types";

// ---- Buttons ----------------------------------------------------------------
// Use buttonClass() on both <button> and <Link> so they look the same.

type Variant = "primary" | "secondary" | "ghost";
type Size = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg disabled:pointer-events-none disabled:opacity-50 cursor-pointer";

const variants: Record<Variant, string> = {
  primary: "bg-primary text-primary-fg hover:brightness-110 active:brightness-95 shadow-[0_0_0_1px_rgba(255,255,255,0.08)_inset]",
  secondary: "border border-border-strong bg-surface text-fg hover:bg-surface-2 hover:border-muted/50",
  ghost: "text-muted hover:text-fg hover:bg-surface-2",
};

const sizes: Record<Size, string> = {
  sm: "h-8 px-3 text-sm",
  md: "h-10 px-4 text-sm",
  lg: "h-12 px-6 text-[15px]",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", extra = "") {
  return `${base} ${variants[variant]} ${sizes[size]} ${extra}`;
}

// ---- Chip (toggleable pill) --------------------------------------------------

export function Chip({
  selected,
  onClick,
  children,
  dot,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
  dot?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
        selected
          ? "border-primary/60 bg-primary/10 text-fg"
          : "border-border bg-surface text-muted hover:border-border-strong hover:text-fg"
      }`}
    >
      {dot && <span className="size-2 rounded-full" style={{ background: dot }} />}
      {children}
    </button>
  );
}

// ---- Language dot -----------------------------------------------------------

export function LanguageDot({ name, className = "" }: { name: string; className?: string }) {
  return (
    <span
      className={`inline-block size-2.5 shrink-0 rounded-full ${className}`}
      style={{ background: LANGUAGE_COLORS[name] ?? "var(--muted)" }}
      aria-hidden="true"
    />
  );
}

// ---- Difficulty badge ---------------------------------------------------------

const difficultyStyle: Record<Difficulty, string> = {
  Easy: "text-easy bg-easy/10 border-easy/30",
  Medium: "text-medium bg-medium/10 border-medium/30",
  Hard: "text-hard bg-hard/10 border-hard/30",
};

export function DifficultyBadge({ info }: { info: DifficultyInfo }) {
  const { level, reason, estimated, skills, estimatedHours } = info;
  return (
    <span className="group/badge relative inline-flex">
      <span
        tabIndex={0}
        className={`inline-flex h-6 items-center gap-1.5 rounded-md border px-2 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${difficultyStyle[level]}`}
      >
        {estimated ? <span className="size-1.5 rounded-full bg-current" /> : <Sparkles className="size-3" />}
        {level}
        {estimated && <span className="font-normal opacity-70">· est.</span>}
      </span>
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-0 z-30 mb-2 w-64 rounded-lg border border-border-strong bg-surface-2 p-3 text-xs leading-relaxed text-fg opacity-0 shadow-xl transition-opacity group-hover/badge:opacity-100 group-focus-within/badge:opacity-100"
      >
        <span className="block">{reason}</span>
        {skills && skills.length > 0 && (
          <span className="mt-2 flex flex-wrap gap-1">
            {skills.map((s) => (
              <span key={s} className="rounded bg-bg px-1.5 py-0.5 text-[11px] text-muted">{s}</span>
            ))}
          </span>
        )}
        {estimatedHours !== undefined && (
          <span className="mt-2 block text-muted">About {estimatedHours} hour{estimatedHours === 1 ? "" : "s"} for you</span>
        )}
        <span className="mt-1.5 block text-muted">
          {estimated ? "Estimated with simple rules." : "Rated by AI for your level."}
        </span>
      </span>
    </span>
  );
}

// ---- Level bars (5 segments) ---------------------------------------------------

export function LevelBars({ level, size = "md" }: { level: number; size?: "sm" | "md" }) {
  return (
    <span className="inline-flex items-center gap-1" aria-label={`Level ${level} of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span
          key={n}
          className={`${size === "sm" ? "h-1.5 w-3" : "h-2 w-6"} rounded-full transition-colors ${
            n <= level ? "bg-primary" : "bg-border"
          }`}
        />
      ))}
    </span>
  );
}

// ---- Avatar ---------------------------------------------------------------------

export function Avatar({
  name,
  src,
  size = 40,
}: {
  name: string;
  src?: string;
  size?: number;
}) {
  if (src) {
    return (
      <Image
        src={src}
        alt={`${name}'s avatar`}
        width={size}
        height={size}
        className="shrink-0 rounded-full border border-border"
        style={{ width: size, height: size }}
        // Small GitHub avatars load straight from GitHub. (Some networks, e.g. NAT64 Wi-Fi,
        // make Next's image optimizer refuse GitHub's address, which broke avatars.)
        unoptimized
      />
    );
  }
  const letters =
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? "")
      .join("") || "?";
  return (
    <span
      aria-label={`${name}'s avatar`}
      role="img"
      className="grid shrink-0 place-items-center rounded-full border border-primary/30 bg-gradient-to-br from-primary/25 to-accent/25 font-semibold text-fg"
      style={{ width: size, height: size, fontSize: size * 0.38 }}
    >
      {letters}
    </span>
  );
}

// ---- Skeleton ----------------------------------------------------------------------

export function Skeleton({ className = "" }: { className?: string }) {
  return <span className={`skeleton block ${className}`} aria-hidden="true" />;
}

// ---- Error state ---------------------------------------------------------------------

export function ErrorState({
  title = "Something went wrong",
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-border bg-surface px-6 py-12 text-center">
      <span className="mb-4 grid size-11 place-items-center rounded-full bg-hard/10 text-hard">
        <TriangleExclamationPoint className="size-5" />
      </span>
      <h3 className="font-semibold">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-muted">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className={buttonClass("secondary", "sm", "mt-5")}>
          <RefreshCw className="size-3.5" /> Try again
        </button>
      )}
    </div>
  );
}

// ---- Section heading -----------------------------------------------------------------

export function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="font-mono text-xs uppercase tracking-[0.18em] text-primary">{children}</p>
  );
}
