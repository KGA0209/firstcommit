// Small reusable UI pieces. Plain Tailwind, no extra libraries.
// Colors come only from the theme tokens in globals.css (bg-surface, text-ink, ...).

import Image from "next/image";
import Link from "next/link";
import { RefreshCw, TriangleExclamationPoint } from "lucide-react";
import { LANGUAGE_COLORS } from "@/lib/constants";
import type { Difficulty, DifficultyInfo } from "@/lib/types";
import { LogoMark } from "./Logo";
import { Popover } from "./Popover";
import { fitsLevel } from "@/lib/levels";

// ---- Buttons ----------------------------------------------------------------
// Use buttonClass() on both <button> and <Link> so they look the same.
//   primary   = the ONE main action on a screen (retro: 2px outline + hard shadow)
//   secondary = "ghost" button in the brand spec (surface + 1.5px border)
//   ghost     = quiet text button (no border)

type Variant = "primary" | "secondary" | "ghost";
type Size = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg transition-[transform,box-shadow,border-color,background-color,color] duration-150 disabled:pointer-events-none disabled:opacity-50 cursor-pointer";

const variants: Record<Variant, string> = {
  primary:
    "border-2 border-outline bg-brand font-bold text-brand-ink shadow-pop hover:-translate-x-px hover:-translate-y-px hover:shadow-pop-lg active:translate-x-0 active:translate-y-0 active:shadow-pop",
  secondary: "border-[1.5px] border-border bg-surface font-semibold text-ink hover:border-ink",
  ghost: "font-medium text-muted hover:bg-surface-2 hover:text-ink",
};

const sizes: Record<Size, string> = {
  sm: "h-8 px-3 text-[13px]",
  md: "h-10 px-4 text-sm",
  lg: "h-12 px-5 text-[15px]",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", extra = "") {
  return `${base} ${variants[variant]} ${sizes[size]} ${extra}`;
}

/** Text link style (brand-text). */
export const linkClass = "font-medium text-brand-text underline-offset-2 hover:underline";

// ---- Chip (toggleable pill, used in forms) ---------------------------------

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
      className={`inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border px-3.5 text-sm transition-colors ${
        selected
          ? "border-ink bg-brand-soft font-semibold text-ink"
          : "border-border bg-surface text-muted hover:border-ink hover:text-ink"
      }`}
    >
      {dot && <span className="size-2 rounded-full" style={{ background: dot }} />}
      {children}
    </button>
  );
}

// ---- Status chips (12px/600 pills) -------------------------------------------

const difficultyChip: Record<Difficulty, string> = {
  Easy: "bg-ok-soft text-ok-text",
  Medium: "bg-med-soft text-med",
  Hard: "bg-hard-soft text-hard",
};
export const difficultyDot: Record<Difficulty, string> = {
  Easy: "bg-ok",
  Medium: "bg-med",
  Hard: "bg-hard",
};

const pill = "inline-flex h-[22px] items-center gap-1 whitespace-nowrap rounded-full px-2.5 text-xs font-semibold";

export function Pill({ tone = "plain", children, className = "" }: { tone?: "plain" | "ok" | "ai" | "brand" | "med" | "hard"; children: React.ReactNode; className?: string }) {
  const tones = {
    plain: "bg-surface-2 text-muted",
    ok: "bg-ok-soft text-ok-text",
    ai: "bg-ai-soft text-ai-text",
    brand: "bg-brand-soft text-brand-text",
    med: "bg-med-soft text-med",
    hard: "bg-hard-soft text-hard",
  };
  return <span className={`${pill} ${tones[tone]} ${className}`}>{children}</span>;
}

/** "✦ Fits you" */
export function FitsChip({ label = "Fits you" }: { label?: string }) {
  return <Pill tone="ai">✦ {label}</Pill>;
}

/**
 * Difficulty chip. Hover, focus or tap it to see why (in a popover that is never cut off).
 * Pass the student's level to show the "fits you" line.
 */
export function DifficultyBadge({ info, level }: { info: DifficultyInfo; level?: number }) {
  const { level: diff, reason, estimated, skills, estimatedHours } = info;
  const fits = level !== undefined ? fitsLevel(diff, level) : undefined;
  return (
    <Popover
      content={
        <span className="block">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className={`${pill} ${difficultyChip[diff]}`}>{diff}</span>
            {fits !== undefined && (
              <span className={fits ? "font-semibold text-ai-text" : "text-muted"}>
                {fits ? `✦ Fits you at Level ${level}` : `A stretch at Level ${level}`}
              </span>
            )}
          </span>
          {skills && skills.length > 0 && (
            <span className="mt-2.5 flex flex-wrap gap-1">
              {skills.map((s) => (
                <span key={s} className="rounded-md bg-surface-2 px-1.5 py-0.5 text-[11.5px] text-muted">{s}</span>
              ))}
            </span>
          )}
          {estimatedHours !== undefined && (
            <span className="mt-2 block font-semibold">About {estimatedHours} hour{estimatedHours === 1 ? "" : "s"} for you</span>
          )}
          {reason && <span className="mt-1.5 block text-muted">{reason}</span>}
          <span className={`mt-2.5 block border-t border-border pt-2 text-xs ${estimated ? "text-muted" : "font-medium text-ai-text"}`}>
            {estimated ? "Estimated with simple rules (AI rating not ready yet)." : "✦ Rated by AI for your level"}
          </span>
        </span>
      }
    >
      {(props) => (
        <button
          type="button"
          {...props}
          aria-label={`Difficulty: ${diff}${estimated ? ", estimated" : ", rated by AI"}`}
          className={`${pill} ${difficultyChip[diff]} cursor-help rounded-full`}
        >
          {!estimated && <span aria-hidden="true">✦</span>}
          {diff}
          {estimated && <span className="font-medium opacity-80">· est.</span>}
        </button>
      )}
    </Popover>
  );
}

// ---- Language dot (GitHub's own language colors) ----------------------------

export function LanguageDot({ name, className = "" }: { name: string; className?: string }) {
  return (
    <span
      className={`inline-block size-2.5 shrink-0 rounded-full ${className}`}
      style={{ background: LANGUAGE_COLORS[name] ?? "var(--muted)" }}
      aria-hidden="true"
    />
  );
}

// ---- Level -----------------------------------------------------------------

/** "LV 2" chip (mono, brand-soft). */
export function LevelChip({ level, className = "" }: { level: number; className?: string }) {
  return (
    <span className={`shrink-0 whitespace-nowrap rounded-md bg-brand-soft px-[7px] py-0.5 font-mono text-[11px] font-bold text-brand-text ${className}`}>
      LV {level}
    </span>
  );
}

/** Level as an 8px progress bar (level 1-5). */
export function LevelBars({ level, size = "md" }: { level: number; size?: "sm" | "md" }) {
  return <ProgressBar value={level / 5} label={`Level ${level} of 5`} className={size === "sm" ? "w-20" : "w-full"} />;
}

export function ProgressBar({ value, label, className = "", tone = "ok" }: { value: number; label?: string; className?: string; tone?: "ok" | "brand" }) {
  const pct = Math.round(Math.max(0, Math.min(1, value)) * 100);
  return (
    <span
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      aria-label={label}
      className={`block h-2 overflow-hidden rounded-full bg-surface-2 ${className}`}
    >
      <span className={`block h-full rounded-full transition-[width] duration-300 ${tone === "ok" ? "bg-ok" : "bg-brand"}`} style={{ width: `${pct}%` }} />
    </span>
  );
}

// ---- Avatar -----------------------------------------------------------------

export function Avatar({ name, src, size = 40 }: { name: string; src?: string; size?: number }) {
  if (src) {
    return (
      <Image
        src={src}
        alt={`${name}'s avatar`}
        width={size}
        height={size}
        className="shrink-0 rounded-full border-2 border-outline bg-surface-2"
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
      className="grid shrink-0 place-items-center rounded-full border-2 border-outline bg-ok font-mono font-bold text-brand-ink"
      style={{ width: size, height: size, fontSize: size * 0.36 }}
    >
      {letters}
    </span>
  );
}

// ---- Panel ------------------------------------------------------------------

/** Flat card: surface + 1px border, radius 12. `featured` = the one retro panel on a screen. */
export function Panel({
  title,
  action,
  featured = false,
  ai = false,
  className = "",
  children,
  as: Tag = "section",
}: {
  title?: React.ReactNode;
  action?: React.ReactNode;
  featured?: boolean;
  ai?: boolean;
  className?: string;
  children: React.ReactNode;
  as?: "section" | "div" | "aside";
}) {
  const look = ai ? "border border-transparent bg-ai-soft" : featured ? "retro bg-surface" : "border border-border bg-surface";
  return (
    <Tag className={`rounded-xl p-4 ${look} ${className}`}>
      {(title || action) && (
        <div className="mb-2.5 flex items-center justify-between gap-2">
          {title && <h2 className={`fc-label ${ai ? "!text-ai-text" : ""}`}>{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </Tag>
  );
}

// ---- Page header (breadcrumbs + title) ---------------------------------------

export function PageHeader({
  crumbs,
  title,
  sub,
  action,
}: {
  crumbs?: { label: string; href?: string }[];
  title: React.ReactNode;
  sub?: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <header className="mb-5">
      {crumbs && crumbs.length > 0 && (
        <nav aria-label="Breadcrumb" className="mb-1.5 text-[12.5px] text-muted">
          {crumbs.map((c, i) => (
            <span key={c.label}>
              {i > 0 && <span className="px-1">/</span>}
              {c.href ? (
                <Link href={c.href} className="hover:text-ink">{c.label}</Link>
              ) : (
                <span aria-current="page">{c.label}</span>
              )}
            </span>
          ))}
        </nav>
      )}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-mono text-2xl font-extrabold tracking-[-0.8px] text-ink">{title}</h1>
          {sub && <p className="mt-1 max-w-2xl text-sm text-muted">{sub}</p>}
        </div>
        {action}
      </div>
    </header>
  );
}

// ---- Kbd hint -----------------------------------------------------------------

export function Kbd({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <kbd className={`inline-flex min-w-[20px] items-center justify-center rounded-[5px] border border-border bg-surface-2 px-1.5 font-mono text-[11px] font-semibold leading-[18px] text-muted ${className}`}>
      {children}
    </kbd>
  );
}

// ---- Note (small info line) ---------------------------------------------------

export function Note({ children, tone = "plain", className = "" }: { children: React.ReactNode; tone?: "plain" | "ai"; className?: string }) {
  return (
    <div
      className={`flex items-start gap-2.5 rounded-lg px-3.5 py-2.5 text-sm ${
        tone === "ai" ? "bg-ai-soft text-ink" : "border border-border bg-surface text-muted"
      } ${className}`}
    >
      {children}
    </div>
  );
}

// ---- Skeleton -------------------------------------------------------------------

export function Skeleton({ className = "" }: { className?: string }) {
  return <span className={`skeleton block ${className}`} aria-hidden="true" />;
}

// ---- Empty state: logo mark with a blinking dot + one line + one action ---------

export function EmptyState({
  title,
  text,
  action,
  className = "",
}: {
  title: string;
  text?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`flex flex-col items-center rounded-xl border border-dashed border-border px-6 py-12 text-center ${className}`}>
      <LogoMark size={44} blink />
      <h3 className="mt-4 font-semibold text-ink">{title}</h3>
      {text && <p className="mt-1 max-w-sm text-sm text-muted">{text}</p>}
      {action && <div className="mt-5 flex flex-wrap justify-center gap-2">{action}</div>}
    </div>
  );
}

// ---- Error state -------------------------------------------------------------------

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
      <span className="mb-4 grid size-11 place-items-center rounded-full bg-hard-soft text-hard">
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

// ---- Eyebrow (orange dot + mono uppercase) -------------------------------------------

export function Eyebrow({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={`inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.08em] text-brand-text ${className}`}>
      <span className="size-2 rounded-full bg-brand" aria-hidden="true" />
      {children}
    </p>
  );
}
