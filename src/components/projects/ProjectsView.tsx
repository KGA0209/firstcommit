"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, CircleDot, Clock, ExternalLink, FolderSearch, Info, Star, ThumbsUp } from "lucide-react";
import { buttonClass, Chip, ErrorState, LanguageDot, Skeleton } from "@/components/ui";
import { GithubIcon } from "@/components/GithubIcon";
import { Term } from "@/components/Glossed";
import { timeAgo } from "@/components/issues/IssueCard";
import { useProfile } from "@/lib/profile";
import { DOMAIN_LANGUAGES, DOMAIN_TOPICS, DOMAINS, LANGUAGES } from "@/lib/constants";
import type { Project, ProjectsResponse, SkillProfile } from "@/lib/types";
import fallbackProjects from "@/data/fallback-projects.json";

function formatStars(n: number) {
  return n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : String(n);
}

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

  return (
    <div>
      {/* Domain tabs */}
      <div role="tablist" aria-label="Domain" className="no-scrollbar -mx-4 flex justify-between overflow-x-auto border-b border-border px-2 sm:mx-0 sm:justify-start sm:gap-1 sm:px-0">
        {DOMAINS.map((d) => (
          <button
            key={d}
            role="tab"
            type="button"
            aria-selected={d === domain}
            onClick={() => setPicked((p) => ({ ...p, domain: d }))}
            className={`relative h-11 shrink-0 whitespace-nowrap px-2 text-[13px] transition-colors sm:px-3.5 sm:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent ${
              d === domain ? "font-medium text-fg" : "text-muted hover:text-fg"
            }`}
          >
            {d}
            {d === domain && <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-primary" />}
          </button>
        ))}
      </div>

      {/* Language chips */}
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span className="mr-1 text-sm text-muted">Language</span>
        {languageOptions.map((l) => (
          <Chip key={l} selected={l === language} onClick={() => setPicked((p) => ({ ...p, language: l }))}>
            <LanguageDot name={l} /> {l}
          </Chip>
        ))}
      </div>

      {profile === null && (
        <p className="mt-5 flex items-start gap-2 rounded-lg border border-accent/30 bg-accent/10 px-3.5 py-3 text-sm">
          <Info className="mt-0.5 size-4 shrink-0 text-accent" />
          <span>
            <Link href="/onboarding" className="font-medium text-accent hover:underline">Create your Skill Profile</Link> to get
            projects picked for your languages and level.
          </span>
        </p>
      )}

      {!loading && data.res?.note && (
        <p className="mt-5 flex items-start gap-2 rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-muted">
          <Info className="mt-0.5 size-4 shrink-0 text-accent" /> {data.res.note}
        </p>
      )}

      <div className="mt-6">
        {loading ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <ProjectSkeleton key={i} />
            ))}
          </div>
        ) : data.error ? (
          <ErrorState title="Couldn't load projects" message={data.error} onRetry={() => setRetry((r) => r + 1)} />
        ) : data.res && data.res.projects.length === 0 ? (
          <div className="flex flex-col items-center rounded-xl border border-dashed border-border px-6 py-14 text-center">
            <span className="mb-4 grid size-11 place-items-center rounded-full bg-surface-2 text-muted">
              <FolderSearch className="size-5" />
            </span>
            <h3 className="font-semibold">No projects found</h3>
            <p className="mt-1 max-w-sm text-sm text-muted">
              No active {domain === "Any" ? "" : `${domain} `}projects in {language} with beginner issues right now. Try the
              &ldquo;Any&rdquo; tab or another language.
            </p>
            <button type="button" onClick={() => setPicked((p) => ({ ...p, domain: "Any" }))} className={buttonClass("secondary", "sm", "mt-5")}>
              Show any domain
            </button>
          </div>
        ) : (
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {data.res?.projects.map((p) => (
              <li key={p.id}>
                <ProjectCard project={p} why={whyItFits(p, profile ?? null, domain)} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function ProjectCard({ project: p, why }: { project: Project; why: string }) {
  return (
    <article className="group flex h-full flex-col rounded-xl border border-border bg-surface p-5 transition-all hover:-translate-y-0.5 hover:border-border-strong hover:shadow-lg hover:shadow-black/20">
      <div className="flex items-center gap-3">
        <Image
          src={p.avatarUrl}
          alt={`${p.owner} avatar`}
          width={36}
          height={36}
          className="size-9 shrink-0 rounded-lg border border-border bg-bg"
          unoptimized // loads straight from GitHub (see Avatar in ui.tsx)
        />
        <div className="min-w-0">
          <p className="truncate text-xs text-muted">{p.owner}</p>
          <h3 className="truncate font-semibold">{p.name}</h3>
        </div>
      </div>

      <p className="mt-3 line-clamp-2 min-h-10 text-sm leading-relaxed text-muted">{p.description || "No description."}</p>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted">
        <span className="inline-flex items-center gap-1"><Star className="size-3.5" /> {formatStars(p.stars)}</span>
        {p.language && (
          <span className="inline-flex items-center gap-1.5"><LanguageDot name={p.language} /> {p.language}</span>
        )}
        <span className="inline-flex items-center gap-1 text-primary">
          <CircleDot className="size-3.5" />
          {p.goodFirstIssues === null ? "5+" : p.goodFirstIssues}{" "}
          <Term id="good-first-issue">good first issue{p.goodFirstIssues === 1 ? "" : "s"}</Term>
        </span>
        <span className="inline-flex items-center gap-1"><Clock className="size-3.5" /> {timeAgo(p.pushedAt)}</span>
      </div>

      <p className="mt-4 flex items-start gap-2 rounded-lg bg-primary/5 px-3 py-2 text-xs leading-relaxed text-fg">
        <ThumbsUp className="mt-px size-3.5 shrink-0 text-primary" />
        <span><span className="font-medium">Why it fits you:</span> {why}</span>
      </p>

      <div className="mt-auto flex flex-wrap gap-2 pt-5">
        <Link href={`/issues?repo=${encodeURIComponent(p.fullName)}`} className={buttonClass("primary", "sm", "flex-1")}>
          See beginner issues <ArrowRight className="size-3.5" />
        </Link>
        <a href={p.url} target="_blank" rel="noreferrer" className={buttonClass("secondary", "sm")} aria-label={`Open ${p.fullName} on GitHub`}>
          <GithubIcon /> <ExternalLink className="size-3.5" />
        </a>
      </div>
    </article>
  );
}

function ProjectSkeleton() {
  return (
    <div className="rounded-xl border border-border bg-surface p-5">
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
