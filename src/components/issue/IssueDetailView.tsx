"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Bookmark,
  ChevronDown,
  CircleDot,
  ExternalLink,
  Info,
  Lock,
  MessageSquare,
  Star,
  UserCheck,
} from "lucide-react";
import { buttonClass, DifficultyBadge, ErrorState, LanguageDot, Skeleton } from "@/components/ui";
import { GithubIcon } from "@/components/GithubIcon";
import { Markdown } from "@/components/Markdown";
import { useToast } from "@/components/Toast";
import { timeAgo } from "@/components/issues/IssueCard";
import { Explainer } from "./Explainer";
import { PrChecklist } from "./PrChecklist";
import { AskAi } from "./AskAi";
import { saveIssueDetail, setIssueStatus, STATUS_LABELS, useProfile, useSavedIssues } from "@/lib/profile";
import { estimateDifficulty } from "@/lib/difficulty";
import { fitsLevel } from "@/lib/levels";
import { useAiDifficulty } from "@/lib/useAiDifficulty";
import type { FeedIssue, IssueDetail, JourneyStatus } from "@/lib/types";

type Load = { key: string; detail?: IssueDetail; error?: { message: string; notFound: boolean } };

export function IssueDetailView({ owner, repo, number }: { owner: string; repo: string; number: number }) {
  const profile = useProfile();
  const saved = useSavedIssues();
  const toast = useToast();
  const [load, setLoad] = useState<Load | null>(null);
  const [retry, setRetry] = useState(0);
  const key = `${owner}/${repo}#${number}:${retry}`;

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/issue?${new URLSearchParams({ owner, repo, number: String(number) })}`)
      .then(async (r) => {
        const body = await r.json();
        if (!r.ok) throw Object.assign(new Error(body.message ?? "Couldn't load this issue."), { notFound: r.status === 404 });
        return body as IssueDetail;
      })
      .then((detail) => !cancelled && setLoad({ key, detail }))
      .catch((e: Error & { notFound?: boolean }) => !cancelled && setLoad({ key, error: { message: e.message, notFound: Boolean(e.notFound) } }));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const detail = load?.key === key ? load.detail : undefined;

  // The student's level for this repo's language (or their main language)
  const repoLang = detail?.repoInfo.language ?? "";
  const skill = profile?.languages.find((l) => l.name === repoLang) ?? profile?.languages[0];
  const level = skill?.level ?? 1;
  const language = repoLang || skill?.name || "";

  // Difficulty: AI rating if available, else the estimate
  const asFeedIssue = useMemo<FeedIssue[]>(() => {
    if (!detail) return [];
    const base = {
      id: detail.id,
      key: detail.key,
      owner: detail.owner,
      repo: detail.repo,
      number: detail.number,
      title: detail.title,
      url: detail.url,
      body: detail.body.slice(0, 1500),
      labels: detail.labels,
      comments: detail.comments,
      createdAt: detail.createdAt,
      updatedAt: detail.updatedAt,
      repoStars: detail.repoInfo.stars,
      repoLanguage: detail.repoInfo.language,
      repoDescription: detail.repoInfo.description,
      repoTopics: detail.repoInfo.topics,
    };
    return [{ ...base, difficulty: estimateDifficulty(base) }];
  }, [detail]);
  const ai = useAiDifficulty(asFeedIssue, level);
  const difficulty = asFeedIssue[0] ? ai.get(asFeedIssue[0]) : undefined;

  if (!load || load.key !== key) return <DetailSkeleton />;

  if (load.error || !detail) {
    return (
      <div className="mx-auto max-w-xl">
        <ErrorState
          title={load.error?.notFound ? "Issue not found" : "Couldn't load this issue"}
          message={load.error?.message ?? "Something went wrong."}
          onRetry={load.error?.notFound ? undefined : () => setRetry((r) => r + 1)}
        />
        <div className="mt-4 text-center">
          <Link href="/issues" className="text-sm text-accent hover:underline">Back to issues</Link>
        </div>
      </div>
    );
  }

  const savedItem = saved?.find((s) => s.key === detail.key);
  const free = detail.state === "open" && !detail.assignee;

  function save() {
    saveIssueDetail({ ...detail!, language: detail!.repoInfo.language, difficulty: difficulty?.level });
    toast("Saved to Journey");
  }

  return (
    <div>
      {/* Header */}
      <header className="mb-8">
        <Link href="/issues" className={buttonClass("ghost", "sm", "-ml-3 mb-4")}>
          <ArrowLeft className="size-4" /> Back to issues
        </Link>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
          <a href={detail.repoInfo.url} target="_blank" rel="noreferrer" className="font-mono hover:text-fg">
            {detail.owner}/<span className="text-fg">{detail.repo}</span>
          </a>
          <span className="inline-flex items-center gap-1"><Star className="size-3.5" /> {detail.repoInfo.stars.toLocaleString("en-US")}</span>
          {detail.repoInfo.language && (
            <span className="inline-flex items-center gap-1.5"><LanguageDot name={detail.repoInfo.language} /> {detail.repoInfo.language}</span>
          )}
        </div>

        <h1 className="mt-3 text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">
          {detail.title} <span className="font-normal text-muted">#{detail.number}</span>
        </h1>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {difficulty && <DifficultyBadge info={difficulty} />}
          {difficulty && fitsLevel(difficulty.level, level) && (
            <span className="inline-flex h-6 items-center rounded-md bg-accent/10 px-2 text-xs text-accent">Fits your level</span>
          )}
          {free ? (
            <span className="inline-flex h-6 items-center gap-1 rounded-md bg-primary/10 px-2 text-xs text-primary">
              <CircleDot className="size-3" /> Free to take
            </span>
          ) : detail.state !== "open" ? (
            <span className="inline-flex h-6 items-center gap-1 rounded-md bg-hard/10 px-2 text-xs text-hard">
              <Lock className="size-3" /> Closed
            </span>
          ) : (
            <span className="inline-flex h-6 items-center gap-1 rounded-md bg-medium/10 px-2 text-xs text-medium">
              <UserCheck className="size-3" /> Assigned to {detail.assignee}
            </span>
          )}
          {detail.labels.slice(0, 4).map((l) => (
            <span key={l.name} className="inline-flex h-6 items-center gap-1.5 rounded-full border border-border px-2 text-[11px] text-muted">
              <span className="size-1.5 rounded-full" style={{ background: `#${l.color}` }} />
              {l.name}
            </span>
          ))}
          <span className="inline-flex items-center gap-1 text-xs text-muted">
            <MessageSquare className="size-3.5" /> {detail.comments} · updated {timeAgo(detail.updatedAt)}
          </span>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          {savedItem ? (
            <label className="relative inline-flex items-center">
              <span className="sr-only">Journey status</span>
              <select
                value={savedItem.status}
                onChange={(e) => {
                  const status = e.target.value as JourneyStatus;
                  // setIssueStatus also handles the level-up + confetti when set to Merged
                  if (!setIssueStatus(detail.key, status)) toast(`Status: ${STATUS_LABELS[status]}`);
                }}
                className="h-10 appearance-none rounded-lg border border-primary/50 bg-primary/10 pl-3.5 pr-9 text-sm text-fg outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                {(Object.keys(STATUS_LABELS) as JourneyStatus[]).map((s) => (
                  <option key={s} value={s} className="bg-surface">
                    {STATUS_LABELS[s]}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 size-4 text-muted" />
            </label>
          ) : (
            <button type="button" onClick={save} className={buttonClass("primary", "md")}>
              <Bookmark className="size-4" /> Save to Journey
            </button>
          )}
          <a href={detail.url} target="_blank" rel="noreferrer" className={buttonClass("secondary", "md")}>
            <GithubIcon /> Open on GitHub <ExternalLink className="size-3.5" />
          </a>
        </div>

        {detail.source === "fallback" && (
          <p className="mt-4 flex items-start gap-2 rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-muted">
            <Info className="mt-0.5 size-4 shrink-0 text-accent" /> Showing a saved copy of this issue. GitHub is unavailable right now.
          </p>
        )}
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="min-w-0 space-y-6">
          <Explainer owner={detail.owner} repo={detail.repo} number={detail.number} level={level} language={language} />

          {/* Original issue */}
          <details className="group overflow-hidden rounded-xl border border-border bg-surface">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 sm:px-6 [&::-webkit-details-marker]:hidden">
              <span>
                <span className="font-semibold">Original issue</span>
                <span className="ml-2 text-xs text-muted">opened by @{detail.author} · {timeAgo(detail.createdAt)}</span>
              </span>
              <ChevronDown className="size-4 text-muted transition-transform group-open:rotate-180" />
            </summary>
            <div className="border-t border-border px-5 py-5 sm:px-6">
              {detail.body ? <Markdown>{detail.body}</Markdown> : <p className="text-sm text-muted">No description.</p>}
            </div>
          </details>

          <AskAi owner={detail.owner} repo={detail.repo} number={detail.number} level={level} language={language} />
        </div>

        <aside className="min-w-0 space-y-6">
          <PrChecklist detail={detail} username={profile?.githubUsername} difficulty={difficulty} />
          {detail.repoInfo.description && (
            <div className="rounded-xl border border-border bg-surface p-5">
              <h2 className="text-sm font-semibold">About {detail.repo}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">{detail.repoInfo.description}</p>
              {detail.repoInfo.topics.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {detail.repoInfo.topics.slice(0, 6).map((t) => (
                    <span key={t} className="rounded-full bg-accent/10 px-2 py-0.5 text-[11px] text-accent">{t}</span>
                  ))}
                </div>
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div aria-label="Loading issue">
      <Skeleton className="mb-6 h-8 w-32" />
      <Skeleton className="h-4 w-56" />
      <Skeleton className="mt-4 h-8 w-4/5" />
      <div className="mt-5 flex gap-2">
        <Skeleton className="h-6 w-20" />
        <Skeleton className="h-6 w-24" />
        <Skeleton className="h-6 w-28" />
      </div>
      <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <Skeleton className="h-96 rounded-xl" />
        <Skeleton className="h-96 rounded-xl" />
      </div>
    </div>
  );
}
