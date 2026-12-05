"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, CircleDot, Clock, ExternalLink, Info, Star } from "lucide-react";
import { buttonClass, EmptyState, ErrorState, LanguageDot, Note, Skeleton } from "@/components/ui";
import { Dropdown, Switch } from "@/components/Dropdown";
import { CursorDot } from "@/components/Logo";
import { FriendlinessBadge } from "@/components/FriendlinessBadge";
import { GithubIcon } from "@/components/GithubIcon";
import { Term } from "@/components/Glossed";
import { formatStars, timeAgo } from "@/components/issues/IssueRow";
import { useProfile } from "@/lib/profile";
import { useRepoHealth } from "@/lib/useRepoHealth";
import { FRIENDLY_MIN } from "@/lib/friendliness";
import { DOMAIN_LANGUAGES, DOMAIN_TOPICS, DOMAINS, LANGUAGES } from "@/lib/constants";
import type { Project, ProjectsResponse, SkillProfile } from "@/lib/types";
import fallbackProjects from "@/data/fallback-projects.json";

function inDomain(p: Project, domain: string) {
  if (p.language && DOMAIN_LANGUAGES[domain]?.includes(p.language)) return true;
  const topics = DOMAIN_TOPICS[domain] ?? [];
  return topics.some((t) => p.topics.includes(t));
}

/** One short line that says why this project fits the student. */
function whyItFits(p: Project, profile: SkillProfile | null, domain: string) {
  const reasons: string[] = [];
  const skill = profile?.languages.find((l) => l.name === p.language);
  if (skill) reasons.push(`Uses ${skill.name}, where you're Level ${skill.level}`);
  else if (p.language) reasons.push(`Written in ${p.language}`);
  if (domain !== "Any" && inDomain(p, domain)) reasons.push(`a ${domain} project`);
  const days = (Date.now() - new Date(p.pushedAt).getTime()) / 86400000;
  if (days < 7) reasons.push("very active this week");
  if ((p.goodFirstIssues ?? 0) >= 10) reasons.push("lots of beginner issues");
  return reasons.join(", ") || "Active project with beginner issues";
}

export function ProjectsView() {
  const profile = useProfile();
  const [picked, setPicked] = useState<{ domain?: string; language?: string }>({});
  const [sort, setSort] = useState<"stars" | "friendliest">("stars");
  const [friendlyOnly, setFriendlyOnly] = useState(false);
  const [data, setData] = useState<{ key: string; res?: ProjectsResponse; error?: string } | null>(null);
  const [retry, setRetry] = useState(0);

  const myLanguages = profile?.languages.map((l) => l.name) ?? [];
  const languageOptions = myLanguages.length ? myLanguages : LANGUAGES.slice(0, 6);
  const firstDomain = profile?.domains.find((d) => DOMAINS.includes(d)) ?? "Any";
  const domain = picked.domain ?? firstDomain;
  const language = picked.language ?? languageOptions[0];
  const key = `${domain}|${language}|${retry}`;

  useEffect(() => {
    if (profile === undefined) return; // wait until we know the profile
    let cancelled = false;
    fetch(`/api/projects?${new URLSearchParams({ domain, languages: language })}`)
      .then(async (r) => {
        if (!r.ok) throw new Error(`Request failed (${r.status})`);
        return (await r.json()) as ProjectsResponse;
      })
      .then((res) => !cancelled && setData({ key, res }))
      .catch(() => {
        // Our own server is unreachable: show the saved examples so the page still works
        if (!cancelled) {
          setData({
            key,
            res: { projects: fallbackProjects as Project[], source: "fallback", note: "Showing saved example projects. We couldn't reach the server." },
          });
        }
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, profile === undefined]);

  const loading = !data || data.key !== key;

  // Friendliness for the projects on screen (loaded in the background)
  const allProjects = loading ? [] : (data.res?.projects ?? []);
  const health = useRepoHealth(allProjects.map((p) => p.fullName));
  const scoreOf = (p: Project) => health.get(p.fullName)?.score ?? -1; // -1 = loading or unknown
  let projects = friendlyOnly ? allProjects.filter((p) => scoreOf(p) >= FRIENDLY_MIN) : allProjects;
  if (sort === "friendliest") projects = [...projects].sort((a, b) => scoreOf(b) - scoreOf(a));

  return (
    <div>
      {/* Filter bar */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Dropdown
          label="Domain"
          value={domain}
          options={DOMAINS.map((d) => ({ value: d, label: d }))}
          display={`Domain: ${domain}`}
          onChange={(d) => setPicked((p) => ({ ...p, domain: d }))}
        />
        <Dropdown
          label="Language"
          value={language}
          options={languageOptions.map((l) => ({ value: l, label: l }))}
          onChange={(l) => setPicked((p) => ({ ...p, language: l }))}
        />
        <Dropdown<"stars" | "friendliest">
          label="Sort"
          value={sort}
          options={[
            { value: "stars", label: "Fit and activity" },
            { value: "friendliest", label: "Friendliest" },
          ]}
          display={`Sort: ${sort === "friendliest" ? "Friendliest" : "Fit"}`}
          onChange={setSort}
        />
        <span className="min-[760px]:ml-auto">
          <Switch label="Friendly repos only (60+)" checked={friendlyOnly} onChange={setFriendlyOnly} />
        </span>
      </div>
      <p className="-mt-2 mb-4 text-[13px] text-muted">Ranked by fit and activity, never by brand.</p>

      {profile === null && (
        <Note tone="ai" className="mb-4">
          <Info className="mt-0.5 size-4 shrink-0 text-ai-text" />
          <span>
            <Link href="/onboarding" className="font-semibold text-brand-text hover:underline">Create your Skill Profile</Link> to get
            projects picked for your languages and level.
          </span>
        </Note>
      )}

      {!loading && data.res?.note && (
        <Note className="mb-4">
          <Info className="mt-0.5 size-4 shrink-0 text-ai-text" /> {data.res.note}
        </Note>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-3 min-[1100px]:grid-cols-2">
          {[0, 1, 2, 3].map((i) => (
            <ProjectSkeleton key={i} />
          ))}
        </div>
      ) : data.error ? (
        <ErrorState title="Couldn't load projects" message={data.error} onRetry={() => setRetry((r) => r + 1)} />
      ) : data.res && data.res.projects.length === 0 ? (
        <EmptyState
          title="No projects found"
          text={`No active ${domain === "Any" ? "" : `${domain} `}projects in ${language} with beginner issues right now. Try “Any” or another language.`}
          action={
            <button type="button" onClick={() => setPicked((p) => ({ ...p, domain: "Any" }))} className={buttonClass("secondary", "sm")}>
              Show any domain
            </button>
          }
        />
      ) : friendlyOnly && projects.length === 0 ? (
          health.pending ? (
            <p className="flex items-center gap-2 py-6 text-sm text-muted"><CursorDot /> Checking which repos are friendly…</p>
          ) : (
            <EmptyState
              title="No friendly repos here right now"
              text="None of these projects scored 60 or more. Turn off the toggle, or try another domain or language."
              action={
                <button type="button" onClick={() => setFriendlyOnly(false)} className={buttonClass("secondary", "sm")}>
                  Show all projects
                </button>
              }
            />
          )
      ) : (
        <ul className="grid grid-cols-1 gap-3 min-[1100px]:grid-cols-2">
          {projects.map((p, i) => (
            <li key={p.id} className="fc-row-in" style={{ "--i": i } as React.CSSProperties}>
              <ProjectCard project={p} why={whyItFits(p, profile ?? null, domain)} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ProjectCard({ project: p, why }: { project: Project; why: string }) {
  return (
    <article className="flex h-full flex-col rounded-xl border border-border bg-surface p-4 transition-colors hover:border-ink">
      <div className="flex items-center gap-3">
        <Image
          src={p.avatarUrl}
          alt={`${p.owner} avatar`}
          width={36}
          height={36}
          className="size-9 shrink-0 rounded-lg border border-border bg-surface-2"
          unoptimized // loads straight from GitHub (see Avatar in ui.tsx)
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs text-muted">{p.owner}</p>
          <h3 className="truncate font-mono text-[15px] font-extrabold tracking-[-0.3px]">{p.name}</h3>
        </div>
        <FriendlinessBadge repo={p.fullName} className="shrink-0" />
      </div>

      <p className="mt-2.5 line-clamp-2 min-h-10 text-sm leading-relaxed text-muted">{p.description || "No description."}</p>

      <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-muted">
        <span className="inline-flex items-center gap-1"><Star className="size-3.5" /> {formatStars(p.stars)}</span>
        {p.language && (
          <span className="inline-flex items-center gap-1.5"><LanguageDot name={p.language} className="size-2" /> {p.language}</span>
        )}
        <span className="inline-flex items-center gap-1 font-semibold text-ok-text">
          <CircleDot className="size-3.5" />
          {p.goodFirstIssues === null ? "5+" : p.goodFirstIssues}{" "}
          <Term id="good-first-issue">good first issue{p.goodFirstIssues === 1 ? "" : "s"}</Term>
        </span>
        <span className="inline-flex items-center gap-1"><Clock className="size-3.5" /> {timeAgo(p.pushedAt)}</span>
      </p>

      <p className="mt-3 rounded-lg bg-surface-2 px-3 py-2 text-[12.5px] leading-relaxed text-ink">
        <span className="font-semibold">Why it fits you:</span> {why}
      </p>

      <div className="mt-auto flex flex-wrap gap-2 pt-4">
        <Link href={`/issues?repo=${encodeURIComponent(p.fullName)}`} className={buttonClass("secondary", "sm", "flex-1")}>
          See beginner issues <ArrowRight className="size-3.5" />
        </Link>
        <a href={p.url} target="_blank" rel="noreferrer" className={buttonClass("ghost", "sm")} aria-label={`Open ${p.fullName} on GitHub`}>
          <GithubIcon /> <ExternalLink className="size-3.5" />
        </a>
      </div>
    </article>
  );
}

function ProjectSkeleton() {
  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <div className="flex items-center gap-3">
        <Skeleton className="size-9 rounded-lg" />
        <div className="space-y-1.5">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-4 w-32" />
        </div>
      </div>
      <Skeleton className="mt-4 h-3.5 w-full" />
      <Skeleton className="mt-2 h-3.5 w-3/4" />
      <Skeleton className="mt-5 h-3 w-2/3" />
      <Skeleton className="mt-4 h-10 w-full rounded-lg" />
      <Skeleton className="mt-5 h-8 w-full rounded-lg" />
    </div>
  );
}
