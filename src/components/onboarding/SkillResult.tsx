"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, Check, Clock, Minus, X } from "lucide-react";
import { buttonClass } from "@/components/ui";
import { getTerm } from "@/lib/glossary";
import { LEVEL_NAMES } from "@/lib/levels";
import { READINESS_LABELS, type ReadinessResult, type SkillCheckResult, type TopicStatus } from "@/lib/quiz";
import type { Level } from "@/lib/types";

// ---- Plant: one picture per level (seed → sprout → plant → bush → flower) ----------

export function LevelPlant({ level, size = 88 }: { level: Level; size?: number }) {
  const leaf = "var(--ok)";
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label={`Level ${level} plant: ${LEVEL_NAMES[level]}`} className="shrink-0">
      {/* stem + leaves grow with the level */}
      {level === 1 && (
        <g>
          <path d="M32 43 V37" stroke={leaf} strokeWidth="2" strokeLinecap="round" />
          <path d="M32 38 C35 38 37 36 37.5 33.5 C34.5 33.5 32.5 35 32 38 Z" fill={leaf} />
          <ellipse cx="32" cy="42.5" rx="4.5" ry="2.5" fill="var(--brand-text)" />
        </g>
      )}
      {level >= 2 && <path d={`M32 46 V${level === 2 ? 36 : level === 3 ? 28 : 20}`} stroke={leaf} strokeWidth="2.5" strokeLinecap="round" />}
      {level >= 2 && <path d="M32 39 C27 39 24 36 23 32 C28 32 31 34 32 39 Z" fill={leaf} />}
      {level >= 2 && <path d="M32 38 C37 38 40 35 41 31 C36 31 33 33 32 38 Z" fill={leaf} />}
      {level >= 3 && <path d="M32 31 C26 31 22 27 21 22 C27 22 31 25 32 31 Z" fill={leaf} />}
      {level >= 3 && <path d="M32 30 C38 30 42 26 43 21 C37 21 33 24 32 30 Z" fill={leaf} />}
      {level >= 4 && <path d="M32 24 C28 23 26 19 26 15 C30 16 32 19 32 24 Z" fill={leaf} />}
      {level >= 4 && <path d="M32 24 C36 23 38 19 38 15 C34 16 32 19 32 24 Z" fill={leaf} />}
      {level >= 5 && (
        <g>
          {[0, 72, 144, 216, 288].map((r) => (
            <ellipse key={r} cx="32" cy="9" rx="3.2" ry="5" fill="var(--hl)" transform={`rotate(${r} 32 14)`} />
          ))}
          <circle cx="32" cy="14" r="3" fill="var(--brand)" />
        </g>
      )}
      {/* pot */}
      <path d="M18 46 H46 L43 60 H21 Z" fill="var(--brand)" />
      <rect x="16" y="44" width="32" height="5" rx="1.5" fill="var(--brand-text)" />
    </svg>
  );
}

// ---- Topic breakdown --------------------------------------------------------------

const STATUS: Record<TopicStatus, { icon: React.ReactNode; label: string; className: string }> = {
  strong: { icon: <Check className="size-3.5" />, label: "Strong", className: "bg-ok-soft text-ok-text" },
  okay: { icon: <Minus className="size-3.5" />, label: "Okay", className: "bg-med-soft text-med" },
  practice: { icon: <X className="size-3.5" />, label: "Needs practice", className: "bg-hard-soft text-hard" },
};

export function TopicBreakdown({ check }: { check: SkillCheckResult }) {
  const order: TopicStatus[] = ["strong", "okay", "practice"];
  const topics = [...check.topics].sort((a, b) => order.indexOf(a.status) - order.indexOf(b.status));
  return (
    <ul className="divide-y divide-border rounded-lg border border-border">
      {topics.map((t) => {
        const s = STATUS[t.status];
        return (
          <li key={t.topic} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
            <span className="min-w-0">
              {t.label} <span className="font-mono text-xs text-muted">{t.correct}/{t.asked}</span>
            </span>
            <span className={`inline-flex h-[22px] shrink-0 items-center gap-1 rounded-full px-2 text-xs font-semibold ${s.className}`}>
              {s.icon} {s.label}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

// ---- Readiness ---------------------------------------------------------------------

const READINESS_TONE = { ready: "bg-ok-soft text-ok-text", almost: "bg-med-soft text-med", new: "bg-hard-soft text-hard" };

export function ReadinessSummary({ readiness, onNavigate }: { readiness: ReadinessResult; onNavigate?: (href: string) => void }) {
  const terms = readiness.terms.map((id) => getTerm(id)).filter((t) => t !== undefined);
  return (
    <div>
      <p className="flex flex-wrap items-center gap-2 text-sm">
        <span className={`inline-flex h-[22px] items-center rounded-full px-2.5 text-xs font-semibold ${READINESS_TONE[readiness.status]}`}>
          {READINESS_LABELS[readiness.status]}
        </span>
        <span className="text-muted">
          {readiness.correct} of {readiness.total} open-source questions right
        </span>
      </p>
      {readiness.status === "ready" ? (
        <p className="mt-2 text-[13px] text-muted">You know the GitHub flow: fork, branch, pull request, review.</p>
      ) : (
        <div className="mt-2 text-[13px]">
          <p className="text-muted">
            Learn next{readiness.missedTopics.length ? ` (${readiness.missedTopics.join(", ")})` : ""}:
          </p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {terms.map((t) => (
              <Link
                key={t.id}
                href={`/learn#${t.id}`}
                onClick={(e) => {
                  if (!onNavigate) return;
                  e.preventDefault();
                  onNavigate(`/learn#${t.id}`);
                }}
                className="inline-flex h-7 items-center gap-1 rounded-md border border-border px-2 text-xs text-ink hover:border-ink">
                <BookOpen className="size-3" /> {t.term}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ---- What the level means ------------------------------------------------------------

const MEANING: Record<Level, string> = {
  1: "You're at the very start, and that's fine. Easy issues like docs fixes and typos teach you the GitHub flow without hard code.",
  2: "You can read simple code and follow what it does. Easy issues are your sweet spot; small bug fixes with clear steps come next.",
  3: "You can follow functions and classes across a file. Easy and Medium issues fit you, like small features and bug fixes with tests.",
  4: "You read code with confidence, tricky parts included. Medium issues fit you well; talk to maintainers before big changes.",
  5: "You can handle most beginner issues and some Hard ones. Pick issues that teach you something new about a real codebase.",
};

export function levelMeaning(level: Level, check?: SkillCheckResult, readiness?: ReadinessResult): string {
  const weak = (check?.topics ?? []).filter((t) => t.status === "practice").map((t) => t.label);
  let text = MEANING[level];
  if (weak.length) text += ` Brush up on ${weak.slice(0, 2).join(" and ")}; the AI will explain those parts more slowly for you.`;
  if (readiness && readiness.status !== "ready") text += " Read the Learn words below before your first pull request.";
  return text;
}

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  return m ? `${m} min ${s} s` : `${s} s`;
}

// ---- The full result screen -------------------------------------------------------------

export function SkillResult({
  language,
  level,
  reason,
  check,
  readiness,
  onNavigate,
}: {
  language: string;
  level: Level;
  reason: string;
  check: SkillCheckResult;
  readiness?: ReadinessResult;
  /** In onboarding the profile must be saved before leaving, so links go through this. */
  onNavigate?: (href: string) => void;
}) {
  const go = (href: string) => (e: React.MouseEvent) => {
    if (!onNavigate) return;
    e.preventDefault();
    onNavigate(href);
  };
  const firstTerm = readiness?.terms.map((id) => getTerm(id)).find((t) => t !== undefined);

  return (
    <div className="space-y-5">
      <div className="retro flex items-center gap-4 rounded-xl bg-brand-soft p-4">
        <LevelPlant level={level} />
        <div className="min-w-0">
          <p className="fc-label">{language} skill check</p>
          <p className="mt-1 font-mono text-2xl font-extrabold leading-tight text-ink">
            Level {level} · {LEVEL_NAMES[level]}
          </p>
          <p className="mt-1 text-[13px] text-ink first-letter:uppercase">{reason.split(": ").slice(1).join(": ")}</p>
          <p className="mt-1.5 inline-flex items-center gap-1 text-xs text-muted">
            <Clock className="size-3.5" /> Took {formatTime(check.seconds)}
          </p>
        </div>
      </div>

      <section>
        <h3 className="fc-label mb-2">Topics</h3>
        <TopicBreakdown check={check} />
      </section>

      {readiness && (
        <section>
          <h3 className="fc-label mb-2">Open source readiness</h3>
          <ReadinessSummary readiness={readiness} onNavigate={onNavigate} />
        </section>
      )}

      <section>
        <h3 className="fc-label mb-2">What this means</h3>
        <p className="text-sm leading-relaxed text-ink">{levelMeaning(level, check, readiness)}</p>
      </section>

      <section>
        <h3 className="fc-label mb-2">Recommended next step</h3>
        <div className="flex flex-wrap gap-2">
          <Link href="/issues?fits=1" onClick={go("/issues?fits=1")} className={buttonClass("secondary", "sm")}>
            Issues that fit Level {level} <ArrowRight className="size-3.5" />
          </Link>
          {firstTerm && (
            <Link href={`/learn#${firstTerm.id}`} onClick={go(`/learn#${firstTerm.id}`)} className={buttonClass("ghost", "sm")}>
              <BookOpen className="size-3.5" /> Learn: {firstTerm.term}
            </Link>
          )}
        </div>
      </section>
    </div>
  );
}
