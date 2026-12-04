"use client";

import Link from "next/link";
import { Bookmark, BookmarkCheck, CircleDot, Clock, MessageSquare, Sparkles, Star } from "lucide-react";
import { DifficultyBadge, LanguageDot } from "@/components/ui";
import { fitsLevel } from "@/lib/levels";
import type { DifficultyInfo, FeedIssue } from "@/lib/types";

export function timeAgo(iso: string) {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 30) return `${days} days ago`;
  const months = Math.floor(days / 30);
  return months === 1 ? "1 month ago" : `${months} months ago`;
}

function formatStars(n: number) {
  return n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : String(n);
}

export function IssueCard({
  issue,
  difficulty,
  level,
  saved,
  onToggleSave,
}: {
  issue: FeedIssue;
  difficulty?: DifficultyInfo;
  level: number;
  saved: boolean;
  onToggleSave: () => void;
}) {
  const d = difficulty ?? issue.difficulty;
  const fits = d ? fitsLevel(d.level, level) : false;
  const href = `/issues/${issue.owner}/${issue.repo}/${issue.number}`;

  return (
    <article className="group relative rounded-xl border border-border bg-surface p-4 transition-all duration-150 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-lg hover:shadow-black/20 focus-within:border-border-strong sm:p-5">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          {/* Repo line */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
            <span className="truncate font-mono">
              {issue.owner}/<span className="text-fg">{issue.repo}</span>
            </span>
            {issue.repoStars >= 0 && (
              <span className="inline-flex items-center gap-1">
                <Star className="size-3.5" /> {formatStars(issue.repoStars)}
              </span>
            )}
            {issue.repoLanguage && (
              <span className="inline-flex items-center gap-1.5">
                <LanguageDot name={issue.repoLanguage} className="size-2" /> {issue.repoLanguage}
              </span>
            )}
            {issue.domainMatch && (
              <span className="rounded border border-border px-1.5 py-px text-[11px]">{issue.domainMatch}</span>
            )}
          </div>

          {/* Title: the whole card is clickable through this link */}
          <h3 className="mt-2 text-[15px] font-medium leading-snug">
            <Link
              href={href}
              className="rounded-sm outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:ring-2 focus-visible:ring-accent group-hover:text-fg"
            >
              {issue.title}
            </Link>
            <span className="ml-1.5 font-mono text-xs font-normal text-muted">#{issue.number}</span>
          </h3>

          {/* Labels (max 3) */}
          {issue.labels.length > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {issue.labels.slice(0, 3).map((l) => (
                <span
                  key={l.name}
                  className="inline-flex max-w-[12rem] items-center gap-1.5 truncate rounded-full border border-border px-2 py-0.5 text-[11px] text-muted"
                >
                  <span className="size-1.5 shrink-0 rounded-full" style={{ background: `#${l.color}` }} />
                  <span className="truncate">{l.name}</span>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Save button sits above the card link */}
        <button
          type="button"
          onClick={onToggleSave}
          aria-pressed={saved}
          aria-label={saved ? "Remove from Journey" : "Save to Journey"}
          className={`relative z-10 inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
            saved
              ? "border-primary/50 bg-primary/10 text-primary"
              : "border-border bg-bg text-muted hover:border-border-strong hover:text-fg"
          }`}
        >
          {saved ? <BookmarkCheck className="size-3.5" /> : <Bookmark className="size-3.5" />}
          <span className="hidden sm:inline">{saved ? "Saved" : "Save"}</span>
        </button>
      </div>

      {/* Badges + meta */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="relative z-10 flex flex-wrap items-center gap-2">
          {d && <DifficultyBadge info={d} />}
          {fits && (
            <span className="inline-flex h-6 items-center gap-1 rounded-md bg-accent/10 px-2 text-xs text-accent">
              <Sparkles className="size-3" /> Fits your level
            </span>
          )}
          <span className="inline-flex h-6 items-center gap-1 rounded-md bg-primary/10 px-2 text-xs text-primary">
            <CircleDot className="size-3" /> Free to take
          </span>
        </span>
        <span className="ml-auto flex items-center gap-3 text-xs text-muted">
          <span className="inline-flex items-center gap-1" title="Comments">
            <MessageSquare className="size-3.5" /> {issue.comments}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="size-3.5" /> updated {timeAgo(issue.updatedAt)}
          </span>
        </span>
      </div>
    </article>
  );
}

export function IssueCardSkeleton() {
  return (
    <div className="rounded-xl border border-border bg-surface p-5" aria-hidden="true">
      <span className="skeleton block h-3 w-40" />
      <span className="skeleton mt-3 block h-4 w-11/12" />
      <span className="skeleton mt-2 block h-4 w-2/3" />
      <div className="mt-4 flex gap-2">
        <span className="skeleton block h-5 w-20 rounded-full" />
        <span className="skeleton block h-5 w-24 rounded-full" />
      </div>
      <div className="mt-4 flex gap-2">
        <span className="skeleton block h-6 w-16" />
        <span className="skeleton block h-6 w-24" />
      </div>
    </div>
  );
}
