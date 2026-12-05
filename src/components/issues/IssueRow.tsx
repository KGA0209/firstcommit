"use client";

import Link from "next/link";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { DifficultyBadge, difficultyDot, FitsChip } from "@/components/ui";
import { FriendlinessBadge } from "@/components/FriendlinessBadge";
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

export function formatStars(n: number) {
  return n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : String(n);
}

/**
 * One issue in a list: difficulty dot · title · meta line (owner/repo · ★ · updated · comments)
 * · up to 2 chips (difficulty + "✦ Fits you"). The save icon shows on hover (always on touch screens).
 */
export function IssueRow({
  issue,
  difficulty,
  level,
  saved,
  onToggleSave,
  index = 0,
}: {
  issue: FeedIssue;
  difficulty?: DifficultyInfo;
  level: number;
  saved?: boolean;
  onToggleSave?: () => void;
  index?: number;
}) {
  const d = difficulty ?? issue.difficulty;
  const fits = d ? fitsLevel(d.level, level) : false;
  const href = `/issues/${issue.owner}/${issue.repo}/${issue.number}`;

  return (
    <li
      className="fc-row-in group relative flex items-start gap-3.5 border-b border-border px-4 py-[13px] transition-colors last:border-b-0 hover:bg-bg"
      style={{ "--i": index } as React.CSSProperties}
    >
      <span className={`mt-[7px] size-[9px] shrink-0 rounded-full ${d ? difficultyDot[d.level] : "bg-border"}`} aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <h3 className="text-[14.5px] font-semibold leading-snug">
          {/* The whole row is clickable through this link */}
          <Link href={href} className="rounded-sm after:absolute after:inset-0 after:content-['']">
            {issue.title}
          </Link>
        </h3>
        <p className="mt-0.5 text-[12.5px] text-muted">
          <b className="font-semibold text-ink">{issue.owner}/{issue.repo}</b>
          {/* Repo friendliness: tiny dot, hover or tap for the breakdown */}
          <FriendlinessBadge repo={`${issue.owner}/${issue.repo}`} variant="dot" className="ml-0.5" />
          {issue.repoStars >= 0 && <> · ★ {formatStars(issue.repoStars)}</>}
          {" "}· updated {timeAgo(issue.updatedAt)} · {issue.comments} comment{issue.comments === 1 ? "" : "s"}
          {issue.domainMatch && <> · {issue.domainMatch}</>}
        </p>
        {/* Phones: chips go under the meta line */}
        {(d || fits) && (
          <div className="relative z-10 mt-2 flex flex-wrap gap-1.5 min-[760px]:hidden">
            {d && <DifficultyBadge info={d} level={level} />}
            {fits && <FitsChip />}
          </div>
        )}
      </div>
      <div className="relative z-10 flex shrink-0 items-center gap-1.5 pt-0.5">
        <span className="hidden items-center gap-1.5 min-[760px]:flex">
          {d && <DifficultyBadge info={d} level={level} />}
          {fits && <FitsChip />}
        </span>
        {onToggleSave && (
          <button
            type="button"
            onClick={onToggleSave}
            aria-pressed={saved}
            aria-label={saved ? `Remove "${issue.title}" from Journey` : `Save "${issue.title}" to Journey`}
            title={saved ? "Saved to Journey" : "Save to Journey"}
            className={`grid size-7 cursor-pointer place-items-center rounded-md transition-[opacity,color,background-color] hover:bg-surface-2 focus-visible:opacity-100 ${
              saved
                ? "text-brand-text opacity-100"
                : "text-muted opacity-100 hover:text-ink min-[760px]:opacity-0 min-[760px]:group-hover:opacity-100 [@media(hover:none)]:opacity-100"
            }`}
          >
            {saved ? <BookmarkCheck className="size-4" /> : <Bookmark className="size-4" />}
          </button>
        )}
      </div>
    </li>
  );
}

export function IssueRowSkeleton() {
  return (
    <li className="flex gap-3.5 border-b border-border px-4 py-[15px] last:border-b-0" aria-hidden="true">
      <span className="skeleton mt-1.5 block size-[9px] rounded-full" />
      <div className="flex-1">
        <span className="skeleton block h-4 w-4/5" />
        <span className="skeleton mt-2 block h-3 w-1/2" />
      </div>
      <span className="skeleton hidden h-5 w-14 rounded-full min-[760px]:block" />
    </li>
  );
}

/** The list container: surface + border, with a header row. */
export function IssueList({ head, children }: { head?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface">
      {head && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface-2 px-4 py-2.5 text-[12.5px] text-muted">
          {head}
        </div>
      )}
      <ul>{children}</ul>
    </div>
  );
}
