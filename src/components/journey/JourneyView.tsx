"use client";

import { useState } from "react";
import Link from "next/link";
import { Bookmark, GitMerge, GitPullRequest, Hammer, Trash2 } from "lucide-react";
import { buttonClass, difficultyDot, EmptyState, LevelChip, ProgressBar, Skeleton } from "@/components/ui";
import { Dropdown } from "@/components/Dropdown";
import { useToast } from "@/components/Toast";
import { Glossed, Term } from "@/components/Glossed";
import { timeAgo } from "@/components/issues/IssueRow";
import { setIssueStatus, STATUS_LABELS, unsaveIssue, useProfile, useSavedIssues } from "@/lib/profile";
import { checklistDone, CHECKLIST_STEPS, issueHref } from "@/lib/journey";
import type { JourneyStatus, SavedIssue } from "@/lib/types";

const STATUSES: JourneyStatus[] = ["interested", "working", "pr_opened", "merged"];

const STATUS_ICON: Record<JourneyStatus, { icon: React.ComponentType<{ className?: string }>; color: string }> = {
  interested: { icon: Bookmark, color: "text-muted" },
  working: { icon: Hammer, color: "text-med" },
  pr_opened: { icon: GitPullRequest, color: "text-ai-text" },
  merged: { icon: GitMerge, color: "text-ok-text" },
};

const EMPTY_COLUMN: Record<JourneyStatus, string> = {
  interested: "Save issues you like from the feed.",
  working: "Tick a checklist step to start working.",
  pr_opened: "Open your pull request and tick step 8.",
  merged: "Your merged PRs will show up here.",
};

export function JourneyView() {
  const saved = useSavedIssues();
  const profile = useProfile();
  const [pickedTab, setMobileTab] = useState<JourneyStatus | null>(null);

  if (saved === undefined || profile === undefined) return <JourneySkeleton />;

  if (saved.length === 0) {
    return (
      <EmptyState
        title="Save an issue to start your journey"
        text="Find an issue that fits you, press Save, and track it here from “Interested” all the way to “Merged”."
        action={<Link href="/issues" className={buttonClass("primary", "md")}>Find issues →</Link>}
      />
    );
  }

  const count = (s: JourneyStatus) => saved.filter((i) => i.status === s).length;
  // Phones show one lane at a time: start on the first lane that has issues
  const mobileTab = pickedTab ?? STATUSES.find((s) => count(s) > 0) ?? "interested";
  const merged = count("merged");
  // How far the student has got on the road to their first merge (0-4)
  const furthest = Math.max(0, ...saved.map((i) => STATUSES.indexOf(i.status) + 1));

  return (
    <div>
      {/* Summary: one line + progress bar + levels */}
      <section className="rounded-xl border border-border bg-surface p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <p className="font-semibold">
            {merged > 0 ? "First merge done! You're an open-source contributor." : `Road to your first merge: step ${furthest} of 4`}
          </p>
          <p className="text-[13px] text-muted">
            {saved.length} saved · {count("working")} working · {count("pr_opened")} PR opened · {merged} merged
          </p>
        </div>
        <ProgressBar value={furthest / 4} label={`Progress: step ${furthest} of 4`} className="mt-3" />
        {profile && (
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] text-muted">
            {profile.languages.slice(0, 4).map((l) => (
              <span key={l.name} className="inline-flex items-center gap-1.5">
                {l.name} <LevelChip level={l.level} />
              </span>
            ))}
            <span className="text-xs">
              <Glossed text="Each merged PR gives +1 level in its language." />
            </span>
          </div>
        )}
      </section>

      {/* Phones: one lane at a time */}
      <div role="tablist" aria-label="Journey status" className="no-scrollbar mt-5 flex overflow-x-auto border-b border-border min-[1000px]:hidden">
        {STATUSES.map((s) => (
          <button
            key={s}
            role="tab"
            type="button"
            aria-selected={mobileTab === s}
            onClick={() => setMobileTab(s)}
            className={`relative h-10 flex-1 shrink-0 cursor-pointer whitespace-nowrap px-1.5 text-[13px] ${mobileTab === s ? "font-bold text-ink" : "font-medium text-muted"}`}
          >
            {STATUS_LABELS[s]} <span className="font-mono text-xs text-muted">{count(s)}</span>
            {mobileTab === s && <span className="absolute inset-x-2 -bottom-px h-[3px] rounded-t bg-brand" />}
          </button>
        ))}
      </div>

      {/* Lanes */}
      <div className="mt-4 grid grid-cols-1 gap-3 min-[1000px]:mt-5 min-[1000px]:grid-cols-4">
        {STATUSES.map((s) => {
          const items = saved.filter((i) => i.status === s);
          const Icon = STATUS_ICON[s].icon;
          return (
            <section key={s} className={`${mobileTab === s ? "block" : "hidden"} min-w-0 min-[1000px]:block`} aria-label={STATUS_LABELS[s]}>
              <h2 className="mb-2 hidden items-center gap-2 px-1 min-[1000px]:flex">
                <Icon className={`size-4 ${STATUS_ICON[s].color}`} />
                <span className="fc-label">{STATUS_LABELS[s]}</span>
                <span className="rounded-[5px] bg-surface-2 px-1.5 font-mono text-[11px] font-semibold text-muted">{items.length}</span>
              </h2>
              <div className="space-y-2 rounded-xl min-[1000px]:min-h-40 min-[1000px]:bg-surface-2/50 min-[1000px]:p-1.5">
                {items.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-border px-3 py-6 text-center text-xs text-muted">
                    <Glossed text={EMPTY_COLUMN[s]} />
                  </p>
                ) : (
                  items.map((item, i) => <JourneyCard key={item.key} item={item} index={i} />)
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function JourneyCard({ item, index }: { item: SavedIssue; index: number }) {
  const toast = useToast();
  const done = checklistDone(item);
  const number = item.key.split("#")[1];

  return (
    <article className="fc-row-in rounded-lg border border-border bg-surface p-3" style={{ "--i": index } as React.CSSProperties}>
      <p className="flex items-center gap-1.5 truncate text-[11.5px] text-muted">
        {item.difficulty && <span className={`size-2 shrink-0 rounded-full ${difficultyDot[item.difficulty]}`} aria-hidden="true" />}
        <span className="truncate font-semibold text-ink">{item.repo}</span>
      </p>
      <Link href={issueHref(item.key)} className="mt-1 line-clamp-2 text-sm font-semibold leading-snug hover:text-brand-text">
        {item.title} <span className="font-mono text-xs font-normal text-muted">#{number}</span>
      </Link>
      <p className="mt-1.5 text-[11.5px] text-muted">
        {[item.language, item.difficulty, `saved ${timeAgo(item.savedAt)}`].filter(Boolean).join(" · ")}
      </p>

      {/* PR checklist progress */}
      <div className="mt-2.5">
        <div className="flex justify-between text-[11px] text-muted">
          <span><Term id="pull-request">PR</Term> checklist</span>
          <span className="font-mono">{done}/{CHECKLIST_STEPS.length}</span>
        </div>
        <ProgressBar value={done / CHECKLIST_STEPS.length} label="Checklist progress" className="mt-1 !h-1.5" />
      </div>

      <div className="mt-2.5 flex items-center gap-1.5">
        <Dropdown<JourneyStatus>
          label={`Status of ${item.title}`}
          value={item.status}
          options={STATUSES.map((s) => ({ value: s, label: STATUS_LABELS[s] }))}
          className="h-8 flex-1 justify-between text-xs"
          onChange={(status) => {
            // setIssueStatus shows the level-up + confetti when set to Merged
            if (!setIssueStatus(item.key, status)) toast(`Moved to ${STATUS_LABELS[status]}`);
          }}
        />
        <button
          type="button"
          onClick={() => {
            unsaveIssue(item.key);
            toast("Removed from Journey", "info");
          }}
          aria-label={`Remove ${item.title} from Journey`}
          title="Remove"
          className="grid size-8 cursor-pointer place-items-center rounded-md text-muted transition-colors hover:bg-hard-soft hover:text-hard"
        >
          <Trash2 className="size-3.5" />
        </button>
      </div>
    </article>
  );
}

function JourneySkeleton() {
  return (
    <div aria-label="Loading your journey">
      <Skeleton className="h-28 rounded-xl" />
      <div className="mt-5 grid grid-cols-1 gap-3 min-[1000px]:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-48 rounded-xl" />
        ))}
      </div>
    </div>
  );
}
