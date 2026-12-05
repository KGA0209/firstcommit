"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, CircleDot, Star } from "lucide-react";
import { buttonClass, DifficultyBadge, EmptyState, FitsChip, LevelChip, PageHeader, Panel, ProgressBar, Skeleton } from "@/components/ui";
import { IssueList, IssueRow, IssueRowSkeleton, formatStars, timeAgo } from "@/components/issues/IssueRow";
import { ContinuePanel } from "@/components/shell/RightRail";
import { FriendlinessBadge } from "@/components/FriendlinessBadge";
import { useToast } from "@/components/Toast";
import { saveIssue, unsaveIssue, useProfile, useSavedIssues } from "@/lib/profile";
import { useAiDifficulty } from "@/lib/useAiDifficulty";
import { useRepoHealth } from "@/lib/useRepoHealth";
import { FRIENDLY_MIN } from "@/lib/friendliness";
import { fitsLevel, weakTopics } from "@/lib/levels";
import { estimateDifficulty } from "@/lib/difficulty";
import { publishFeed } from "@/lib/feedStore";
import { DOMAINS } from "@/lib/constants";
import { matchesIssueLanguage, toIssueLanguage } from "@/lib/issueLanguages";
import type { FeedIssue, IssuesResponse, JourneyStatus, Project, ProjectsResponse } from "@/lib/types";
import fallbackIssues from "@/data/fallback-issues.json";
import fallbackProjects from "@/data/fallback-projects.json";

const STATUSES: JourneyStatus[] = ["interested", "working", "pr_opened", "merged"];
const NONE: FeedIssue[] = [];

/** Home: continue · issue of the day · journey + level · 3 recommended issues · 2 projects. */
export function HomeView() {
  const profile = useProfile();
  const saved = useSavedIssues();
  const toast = useToast();
  const [issues, setIssues] = useState<FeedIssue[] | null>(null);
  const [projects, setProjects] = useState<Project[] | null>(null);
  // Today's number (days since 1970), picks the "issue of the day"
  const [day, setDay] = useState(0);

  const main = profile?.languages[0];
  const language = main?.name ?? "";
  const domain = profile?.domains[0] ?? "Any";
  const projectDomain = profile?.domains.find((d) => DOMAINS.includes(d)) ?? "Any";
  const level = main?.level ?? 1;
  const issueLang = toIssueLanguage(profile?.issueLanguage); // English unless the profile says otherwise

  // Same requests as the Issues and Projects pages (the server caches them)
  useEffect(() => {
    if (!language) return;
    let cancelled = false;
    fetch(`/api/issues?${new URLSearchParams({ languages: language, domain, page: "1", issueLang })}`)
      .then((r) => (r.ok ? (r.json() as Promise<IssuesResponse>) : Promise.reject()))
      .then((d) => {
        if (cancelled) return;
        setDay(Math.floor(Date.now() / 86400000));
        setIssues(d.issues);
      })
      .catch(() => {
        if (cancelled) return;
        setDay(Math.floor(Date.now() / 86400000));
        const all = (fallbackIssues as FeedIssue[]).map((i) => ({ ...i, difficulty: estimateDifficulty(i) }));
        const same = all.filter((i) => i.repoLanguage?.toLowerCase() === language.toLowerCase());
        setIssues((same.length ? same : all).filter((i) => matchesIssueLanguage(i.lang, issueLang)));
      });
    fetch(`/api/projects?${new URLSearchParams({ domain: projectDomain, languages: language })}`)
      .then((r) => (r.ok ? (r.json() as Promise<ProjectsResponse>) : Promise.reject()))
      .then((d) => !cancelled && setProjects(d.projects))
      .catch(() => !cancelled && setProjects(fallbackProjects as Project[]));
    return () => {
      cancelled = true;
    };
  }, [language, domain, projectDomain, issueLang]);

  useEffect(() => {
    if (issues) publishFeed(issues.length, issues);
  }, [issues]);

  // Rate only the issues shown here (answers are cached for 24h)
  const ai = useAiDifficulty(issues ? issues.slice(0, 10) : NONE, level, weakTopics(main?.skillCheck));
  // Repo friendliness for the same 10 issues: friendly repos (60+) are shown first
  const health = useRepoHealth((issues ?? []).slice(0, 10).map((i) => `${i.owner}/${i.repo}`));

  if (profile === undefined || saved === undefined) return <HomeSkeleton />;
  if (!profile) {
    return (
      <div className="px-4 py-10 min-[760px]:px-[26px]">
        <EmptyState
          title="Let's build your Skill Profile first"
          text="It takes about 2 minutes. Then Home shows issues and projects that fit you."
          action={<Link href="/onboarding" className={buttonClass("primary", "md")}>Create my profile →</Link>}
        />
      </div>
    );
  }

  // Rank the issues: "fits you" counts most, then a friendly repo (score 60+)
  const withDiff = (issues ?? []).slice(0, 10).map((i) => ({ issue: i, d: ai.get(i) }));
  const rank = (x: (typeof withDiff)[number]) =>
    (x.d && fitsLevel(x.d.level, level) ? 2 : 0) +
    ((health.get(`${x.issue.owner}/${x.issue.repo}`)?.score ?? -1) >= FRIENDLY_MIN ? 1 : 0);
  const ranked = [...withDiff].sort((a, b) => rank(b) - rank(a));
  // Issue of the day: one of the best-ranked issues, a different one each day
  const pool = ranked.filter((x) => rank(x) === rank(ranked[0]));
  const today = pool.length ? pool[day % pool.length] : undefined;
  const recommended = ranked.filter((x) => x !== today).slice(0, 3);

  const savedKeys = new Set(saved.map((s) => s.key));
  const toggleSave = (issue: FeedIssue) => {
    if (savedKeys.has(issue.key)) {
      unsaveIssue(issue.key);
      toast("Removed from Journey", "info");
    } else {
      saveIssue(issue, ai.get(issue));
      toast("Saved to Journey");
    }
  };

  const count = (s: JourneyStatus) => saved.filter((i) => i.status === s).length;
  const furthest = Math.max(0, ...saved.map((i) => STATUSES.indexOf(i.status) + 1));

  return (
    <div className="space-y-5">
      <PageHeader
        crumbs={[{ label: "Home" }]}
        title={`Hi, ${profile.name.split(" ")[0]}`}
        sub="Here is where you are on the road to your first merge."
      />

      <div className="grid gap-4 min-[1180px]:grid-cols-2">
        <ContinuePanel featured />

        <Panel title="Your journey" action={<Link href="/journey" className="text-xs font-medium text-brand-text hover:underline">Open</Link>}>
          <p className="text-[15px] font-semibold">
            {count("merged") > 0 ? "First merge done. Keep going!" : `Step ${furthest} of 4 to your first merge`}
          </p>
          <ProgressBar value={furthest / 4} label="Journey progress" className="mt-2.5" />
          <p className="mt-1.5 text-[13px] text-muted">
            {saved.length} saved · {count("working")} working · {count("pr_opened")} PR opened · {count("merged")} merged
          </p>
          {main && (
            <p className="mt-3 flex items-center gap-2 text-[13px] text-muted">
              <LevelChip level={main.level} /> {main.name} · one merged PR = +1 level
            </p>
          )}
        </Panel>
      </div>

      {/* Issue of the day */}
      <Panel title="Issue of the day">
        {!issues ? (
          <div className="space-y-2">
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-3.5 w-1/2" />
          </div>
        ) : !today ? (
          <p className="text-sm text-muted">No issue found right now. Try the Issues page.</p>
        ) : (
          <div className="flex flex-col items-start gap-3 min-[600px]:flex-row min-[600px]:justify-between">
            <div className="min-w-0 flex-1">
              <Link href={`/issues/${today.issue.owner}/${today.issue.repo}/${today.issue.number}`} className="text-[17px] font-semibold leading-snug hover:text-brand-text">
                {today.issue.title}
              </Link>
              <p className="mt-1 text-[13px] text-muted">
                <b className="font-semibold text-ink">{today.issue.owner}/{today.issue.repo}</b> · ★ {formatStars(today.issue.repoStars)} · updated {timeAgo(today.issue.updatedAt)}
              </p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {today.d && <DifficultyBadge info={today.d} level={level} />}
                {today.d && fitsLevel(today.d.level, level) && <FitsChip />}
                <FriendlinessBadge repo={`${today.issue.owner}/${today.issue.repo}`} />
              </div>
              {today.d?.reason && <p className="mt-2 text-[13px] text-muted">{today.d.reason}</p>}
            </div>
            <Link href={`/issues/${today.issue.owner}/${today.issue.repo}/${today.issue.number}`} className={buttonClass("secondary", "sm")}>
              <span className="text-ai-text">✦</span> Explain it
            </Link>
          </div>
        )}
      </Panel>

      {/* Recommended issues */}
      <section>
        <div className="mb-2.5 flex items-center justify-between">
          <h2 className="fc-label">Recommended for you</h2>
          <Link href="/issues" className="inline-flex items-center gap-1 text-[13px] font-medium text-brand-text hover:underline">
            All issues <ArrowRight className="size-3.5" />
          </Link>
        </div>
        <IssueList>
          {!issues
            ? [0, 1, 2].map((i) => <IssueRowSkeleton key={i} />)
            : recommended.map((x, i) => (
                <IssueRow
                  key={x.issue.id}
                  index={i}
                  issue={x.issue}
                  difficulty={x.d}
                  level={level}
                  saved={savedKeys.has(x.issue.key)}
                  onToggleSave={() => toggleSave(x.issue)}
                />
              ))}
        </IssueList>
      </section>

      {/* Projects */}
      <section>
        <div className="mb-2.5 flex items-center justify-between">
          <h2 className="fc-label">Projects to follow</h2>
          <Link href="/projects" className="inline-flex items-center gap-1 text-[13px] font-medium text-brand-text hover:underline">
            All projects <ArrowRight className="size-3.5" />
          </Link>
        </div>
        <div className="grid gap-3 min-[1180px]:grid-cols-2">
          {!projects
            ? [0, 1].map((i) => <Skeleton key={i} className="h-28 rounded-xl" />)
            : projects.slice(0, 2).map((p) => (
                <Link key={p.id} href={`/issues?repo=${encodeURIComponent(p.fullName)}`} className="group flex gap-3 rounded-xl border border-border bg-surface p-4 transition-colors hover:border-ink">
                  <Image src={p.avatarUrl} alt="" width={36} height={36} className="size-9 shrink-0 rounded-lg border border-border" unoptimized />
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{p.fullName}</p>
                    <p className="mt-0.5 line-clamp-2 text-[13px] text-muted">{p.description || "No description."}</p>
                    <p className="mt-2 flex flex-wrap items-center gap-x-3 text-xs text-muted">
                      <span className="inline-flex items-center gap-1"><Star className="size-3.5" /> {formatStars(p.stars)}</span>
                      {p.language && <span>{p.language}</span>}
                      <span className="inline-flex items-center gap-1 text-ok-text">
                        <CircleDot className="size-3.5" /> {p.goodFirstIssues ?? "5+"} beginner issues
                      </span>
                    </p>
                  </div>
                </Link>
              ))}
        </div>
      </section>
    </div>
  );
}

function HomeSkeleton() {
  return (
    <div className="space-y-5" aria-label="Loading">
      <Skeleton className="h-10 w-48" />
      <div className="grid gap-4 min-[1180px]:grid-cols-2">
        <Skeleton className="h-40 rounded-xl" />
        <Skeleton className="h-40 rounded-xl" />
      </div>
      <Skeleton className="h-28 rounded-xl" />
      <Skeleton className="h-48 rounded-xl" />
    </div>
  );
}
