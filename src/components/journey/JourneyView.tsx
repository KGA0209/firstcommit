"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Bookmark, ChevronDown, CircleDot, GitMerge, GitPullRequest, Hammer, Trash2, Trophy } from "lucide-react";
import { buttonClass, LanguageDot, LevelBars, Skeleton } from "@/components/ui";
import { useToast } from "@/components/Toast";
import { Glossed, Term } from "@/components/Glossed";
import { timeAgo } from "@/components/issues/IssueCard";
import { setIssueStatus, STATUS_LABELS, unsaveIssue, useProfile, useSavedIssues } from "@/lib/profile";
import { LEVEL_NAMES } from "@/lib/levels";
import type { JourneyStatus, Level, SavedIssue } from "@/lib/types";

const STATUSES: JourneyStatus[] = ["interested", "working", "pr_opened", "merged"];
const CHECKLIST_STEPS = 9; // see PrChecklist

const STATUS_STYLE: Record<JourneyStatus, { icon: React.ComponentType<{ className?: string }>; color: string; dot: string }> = {
  interested: { icon: Bookmark, color: "text-muted", dot: "bg-muted" },
  working: { icon: Hammer, color: "text-medium", dot: "bg-medium" },
  pr_opened: { icon: GitPullRequest, color: "text-accent", dot: "bg-accent" },
  merged: { icon: GitMerge, color: "text-primary", dot: "bg-primary" },
};

const EMPTY_COLUMN: Record<JourneyStatus, string> = {
  interested: "Save issues you like from the feed.",
  working: "Tick a checklist step to start working.",
  pr_opened: "Open your pull request and tick step 8.",
  merged: "Your merged PRs will show up here.",
};

/** "owner/repo#12" → link to our issue page */
function issueHref(key: string) {
  const match = /^([^/]+)\/([^#]+)#(\d+)$/.exec(key);
  return match ? `/issues/${match[1]}/${match[2]}/${match[3]}` : "/issues";
}

export function JourneyView() {
  const saved = useSavedIssues();
  const profile = useProfile();
  const [pickedTab, setMobileTab] = useState<JourneyStatus | null>(null);

  if (saved === undefined || profile === undefined) return <JourneySkeleton />;

  if (saved.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-2xl border border-dashed border-border px-6 py-16 text-center">
        <span className="mb-4 grid size-12 place-items-center rounded-full bg-primary/10 text-primary">
          <Bookmark className="size-5" />
        </span>
        <h2 className="text-lg font-semibold">Save an issue to start your journey</h2>
        <p className="mt-1 max-w-sm text-sm text-muted">
          Find an issue that fits you, press Save, and track it here from &ldquo;Interested&rdquo; all the way to &ldquo;Merged&rdquo;.
        </p>
        <Link href="/issues" className={buttonClass("primary", "md", "mt-6")}>
          Find issues <ArrowRight className="size-4" />
        </Link>
      </div>
    );
  }

  const count = (s: JourneyStatus) => saved.filter((i) => i.status === s).length;
  // Phones show one column at a time: start on the first column that has issues
  const mobileTab = pickedTab ?? STATUSES.find((s) => count(s) > 0) ?? "interested";
  const merged = count("merged");
  // How far the student has got on the road to their first merge (0-4)
  const furthest = Math.max(0, ...saved.map((i) => STATUSES.indexOf(i.status) + 1));

  return (
    <div>
      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-semibold">{merged > 0 ? "First merge done!" : "Road to your first merge"}</h2>
            <p className="text-sm text-muted">
              {saved.length} saved · {count("working")} working · {count("pr_opened")} PR opened · {merged} merged
            </p>
          </div>
          {merged > 0 && (
            <p className="mt-2 flex items-center gap-2 text-sm text-primary">
              <Trophy className="size-4" /> You&apos;re an open-source contributor now. Keep going!
            </p>
          )}
          <ol className="mt-6 grid grid-cols-4 gap-2" aria-label={`Progress: step ${furthest} of 4`}>
            {STATUSES.map((s, i) => {
              const done = i < furthest;
              const Icon = STATUS_STYLE[s].icon;
              return (
                <li key={s}>
                  <div className={`h-1.5 rounded-full ${done ? "bg-primary" : "bg-border"}`} />
                  <p className={`mt-2.5 flex items-start gap-1.5 text-xs leading-tight ${done ? "text-fg" : "text-muted"}`}>
                    <Icon className={`hidden size-3.5 shrink-0 sm:block ${done ? "text-primary" : ""}`} />
                    <span>{s === "interested" ? "Saved" : STATUS_LABELS[s]}</span>
                  </p>
                </li>
              );
            })}
          </ol>
        </section>

        <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Your levels</h2>
            <Link href="/profile" className="text-xs text-accent hover:underline">View profile</Link>
          </div>
          {profile ? (
            <ul className="mt-4 space-y-3">
              {profile.languages.slice(0, 4).map((l) => (
                <li key={l.name} className="flex items-center gap-3 text-sm">
                  <LanguageDot name={l.name} />
                  <span className="min-w-0 flex-1 truncate">{l.name}</span>
                  <LevelBars level={l.level} size="sm" />
                  <span className="w-20 text-right text-xs text-muted">L{l.level} · {LEVEL_NAMES[l.level as Level]}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-muted">
              <Link href="/onboarding" className="text-accent hover:underline">Create a Skill Profile</Link> to track your levels.
            </p>
          )}
          <p className="mt-4 text-xs text-muted">
            <Glossed text="Each merged PR gives +1 level in its language." />
          </p>
        </section>
      </div>

      {/* Mobile: one column at a time */}
      <div role="tablist" aria-label="Journey status" className="no-scrollbar -mx-4 mt-8 flex overflow-x-auto border-b border-border px-2 lg:hidden">
        {STATUSES.map((s) => (
          <button
            key={s}
            role="tab"
            type="button"
            aria-selected={mobileTab === s}
            onClick={() => setMobileTab(s)}
            className={`relative h-11 flex-1 shrink-0 whitespace-nowrap px-1.5 text-[13px] ${mobileTab === s ? "font-medium text-fg" : "text-muted"}`}
          >
            {STATUS_LABELS[s]} <span className="ml-0.5 text-xs text-muted">{count(s)}</span>
            {mobileTab === s && <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-primary" />}
          </button>
        ))}
      </div>

      {/* Board */}
      <div className="mt-4 grid grid-cols-1 gap-4 lg:mt-8 lg:grid-cols-4">
        {STATUSES.map((s) => {
          const items = saved.filter((i) => i.status === s);
          const Icon = STATUS_STYLE[s].icon;
          return (
            <section key={s} className={`${mobileTab === s ? "block" : "hidden"} min-w-0 lg:block`} aria-label={STATUS_LABELS[s]}>
              <h2 className="mb-3 hidden items-center gap-2 px-1 text-sm font-medium lg:flex">
                <Icon className={`size-4 ${STATUS_STYLE[s].color}`} />
                {STATUS_LABELS[s]}
                <span className="rounded-full bg-surface-2 px-2 py-0.5 text-xs text-muted">{items.length}</span>
              </h2>
              <div className="space-y-3 rounded-xl lg:min-h-40 lg:bg-surface/40 lg:p-2">
                {items.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-border px-3 py-6 text-center text-xs text-muted">
                    <Glossed text={EMPTY_COLUMN[s]} />
                  </p>
                ) : (
                  items.map((item) => <JourneyCard key={item.key} item={item} />)
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function JourneyCard({ item }: { item: SavedIssue }) {
  const toast = useToast();
  const done = Object.values(item.checklist ?? {}).filter(Boolean).length;
  const number = item.key.split("#")[1];
  const diffColor = { Easy: "text-easy", Medium: "text-medium", Hard: "text-hard" } as const;

  return (
    <article className="rounded-lg border border-border bg-surface p-3.5 transition-colors hover:border-border-strong">
      <p className="truncate font-mono text-[11px] text-muted">{item.repo}</p>
      <Link href={issueHref(item.key)} className="mt-1 line-clamp-2 text-sm font-medium leading-snug hover:text-accent">
        {item.title} <span className="font-normal text-muted">#{number}</span>
      </Link>

      <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted">
        {item.language && (
          <span className="inline-flex items-center gap-1.5"><LanguageDot name={item.language} className="size-2" /> {item.language}</span>
        )}
        {item.difficulty && (
          <span className={`inline-flex items-center gap-1 ${diffColor[item.difficulty]}`}>
            <CircleDot className="size-3" /> {item.difficulty}
          </span>
        )}
        <span>saved {timeAgo(item.savedAt)}</span>
      </div>

      {/* PR checklist progress */}
      <div className="mt-3">
        <div className="flex justify-between text-[11px] text-muted">
          <span><Term id="pull-request">PR</Term> checklist</span>
          <span>{done}/{CHECKLIST_STEPS}</span>
        </div>
        <div className="mt-1 h-1 overflow-hidden rounded-full bg-border">
          <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(done / CHECKLIST_STEPS) * 100}%` }} />
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2">
        <label className="relative flex-1">
          <span className="sr-only">Status of {item.title}</span>
          <select
            value={item.status}
            onChange={(e) => {
              const status = e.target.value as JourneyStatus;
              // setIssueStatus shows the level-up + confetti when set to Merged
              if (!setIssueStatus(item.key, status)) toast(`Moved to ${STATUS_LABELS[status]}`);
            }}
            className="h-8 w-full appearance-none rounded-md border border-border bg-bg pl-2.5 pr-7 text-xs text-fg outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {STATUSES.map((s) => (
              <option key={s} value={s} className="bg-surface">{STATUS_LABELS[s]}</option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-2 top-2 size-4 text-muted" />
        </label>
        <button
          type="button"
          onClick={() => {
            unsaveIssue(item.key);
            toast("Removed from Journey", "info");
          }}
          aria-label={`Remove ${item.title} from Journey`}
          title="Remove"
          className="grid size-8 place-items-center rounded-md text-muted transition-colors hover:bg-hard/10 hover:text-hard focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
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
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Skeleton className="h-40 rounded-xl" />
        <Skeleton className="h-40 rounded-xl" />
      </div>
      <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-48 rounded-xl" />
        ))}
      </div>
    </div>
  );
}
