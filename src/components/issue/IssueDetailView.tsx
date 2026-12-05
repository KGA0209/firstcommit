"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Bookmark, ExternalLink, Info, Languages, LoaderCircle, Lock, MessageSquare, Star, UserCheck } from "lucide-react";
import { buttonClass, DifficultyBadge, ErrorState, FitsChip, LanguageDot, PageHeader, Panel, Pill, Skeleton } from "@/components/ui";
import { CursorLoader } from "@/components/Logo";
import { Dropdown } from "@/components/Dropdown";
import { GithubIcon } from "@/components/GithubIcon";
import { Markdown } from "@/components/Markdown";
import { FriendlinessPanel } from "@/components/FriendlinessBadge";
import { useToast } from "@/components/Toast";
import { formatStars, timeAgo } from "@/components/issues/IssueRow";
import { Explainer } from "./Explainer";
import { PrChecklist } from "./PrChecklist";
import { AskAi } from "./AskAi";
import { saveIssueDetail, setIssueStatus, STATUS_LABELS, useProfile, useSavedIssues } from "@/lib/profile";
import { checklistDone, CHECKLIST_STEPS } from "@/lib/journey";
import { estimateDifficulty } from "@/lib/difficulty";
import { fitsLevel, weakTopics } from "@/lib/levels";
import { useAiDifficulty } from "@/lib/useAiDifficulty";
import { getAiCache, setAiCache } from "@/lib/aiCache";
import { answerLanguage, languageName, toIssueLanguage, UNSURE_LANG } from "@/lib/issueLanguages";
import type { FeedIssue, IssueDetail, JourneyStatus, TranslateResponse } from "@/lib/types";

type Load = { key: string; detail?: IssueDetail; error?: { message: string; notFound: boolean } };
type Tab = "overview" | "explain" | "checklist" | "ask";

const TABS: { id: Tab; label: string; ai?: boolean }[] = [
  { id: "overview", label: "Overview" },
  { id: "explain", label: "Explain", ai: true },
  { id: "checklist", label: "Checklist" },
  { id: "ask", label: "Ask AI", ai: true },
];

export function IssueDetailView({ owner, repo, number }: { owner: string; repo: string; number: number }) {
  const profile = useProfile();
  const saved = useSavedIssues();
  const toast = useToast();
  const [load, setLoad] = useState<Load | null>(null);
  const [retry, setRetry] = useState(0);
  const [tab, setTab] = useState<Tab>("explain");
  const tabRefs = useRef<Record<Tab, HTMLButtonElement | null>>({ overview: null, explain: null, checklist: null, ask: null });
  const key = `${owner}/${repo}#${number}:${retry}`;
  // English translation (only offered when the issue is written in another language)
  const [translation, setTranslation] = useState<{ key: string; result?: TranslateResponse; loading?: boolean; showOriginal?: boolean } | null>(null);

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
  const weak = useMemo(() => weakTopics(skill?.skillCheck), [skill]); // from the skill check, for the AI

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
  const ai = useAiDifficulty(asFeedIssue, level, weak);
  const difficulty = asFeedIssue[0] ? ai.get(asFeedIssue[0]) : undefined;

  const crumbs = [
    { label: "Home", href: "/home" },
    { label: "Issues", href: "/issues" },
    { label: `${repo}#${number}` },
  ];

  if (!load || load.key !== key) return <DetailSkeleton crumbs={crumbs} />;

  if (load.error || !detail) {
    return (
      <div className="mx-auto max-w-xl">
        <PageHeader crumbs={crumbs} title="Issue" />
        <ErrorState
          title={load.error?.notFound ? "Issue not found" : "Couldn't load this issue"}
          message={load.error?.message ?? "Something went wrong."}
          onRetry={load.error?.notFound ? undefined : () => setRetry((r) => r + 1)}
        />
        <div className="mt-4 text-center">
          <Link href="/issues" className="text-sm font-medium text-brand-text hover:underline">Back to issues</Link>
        </div>
      </div>
    );
  }

  const savedItem = saved?.find((s) => s.key === detail.key);
  // The AI explainer and chat answer in English, or in the profile's issue language
  const answerIn = answerLanguage(toIssueLanguage(profile?.issueLanguage));
  const foreign = detail.lang !== "en" && detail.lang !== UNSURE_LANG;
  const tr = translation?.key === key ? translation : null;
  const shown = tr?.result && !tr.showOriginal ? tr.result : null; // translated text on screen

  async function translate() {
    const cacheKey = `translate:${detail!.key}`.toLowerCase();
    const cached = getAiCache<TranslateResponse>(cacheKey);
    if (cached) {
      setTranslation({ key, result: cached });
      setTab("overview");
      return;
    }
    setTranslation({ key, loading: true });
    try {
      const res = await fetch("/api/ai/translate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ owner: detail!.owner, repo: detail!.repo, number: detail!.number }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.message ?? "Translation isn't available right now.");
      setAiCache(cacheKey, body);
      setTranslation({ key, result: body as TranslateResponse });
      setTab("overview"); // show the translated issue
    } catch (e) {
      setTranslation(null);
      toast((e as Error).message, "info");
    }
  }
  const free = detail.state === "open" && !detail.assignee;
  const fits = difficulty ? fitsLevel(difficulty.level, level) : false;

  function save() {
    saveIssueDetail({ ...detail!, language: detail!.repoInfo.language, difficulty: difficulty?.level });
    toast("Saved to Journey");
  }

  // Tabs: arrow keys move between them (standard tab pattern)
  function onTabKey(e: React.KeyboardEvent, i: number) {
    const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = TABS[(i + dir + TABS.length) % TABS.length].id;
    setTab(next);
    tabRefs.current[next]?.focus();
  }

  const statusLine = free ? (
    <Pill tone="ok">Free to take</Pill>
  ) : detail.state !== "open" ? (
    <Pill tone="hard"><Lock className="size-3" /> Closed</Pill>
  ) : (
    <Pill tone="med"><UserCheck className="size-3" /> Assigned to {detail.assignee}</Pill>
  );

  const repoPanel = (
    <Panel title="Repository">
      <a href={detail.repoInfo.url} target="_blank" rel="noreferrer" className="font-semibold hover:text-brand-text">
        {detail.owner}/{detail.repo}
      </a>
      <p className="mt-1 flex flex-wrap items-center gap-x-3 text-[13px] text-muted">
        <span className="inline-flex items-center gap-1"><Star className="size-3.5" /> {formatStars(detail.repoInfo.stars)}</span>
        {detail.repoInfo.language && (
          <span className="inline-flex items-center gap-1.5"><LanguageDot name={detail.repoInfo.language} className="size-2" /> {detail.repoInfo.language}</span>
        )}
      </p>
      {detail.repoInfo.description && <p className="mt-2 text-[13px] leading-relaxed text-muted">{detail.repoInfo.description}</p>}
      {detail.repoInfo.topics.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {detail.repoInfo.topics.slice(0, 6).map((t) => (
            <Pill key={t}>{t}</Pill>
          ))}
        </div>
      )}
    </Panel>
  );

  return (
    <div>
      <PageHeader crumbs={crumbs} title={<span className="block text-[22px] leading-tight">{shown?.title ?? detail.title}</span>} />
      <p className="-mt-3 mb-5 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-[13px] text-muted">
        <span className="font-mono">#{detail.number}</span>
        <span>·</span>
        <b className="font-semibold text-ink">{detail.owner}/{detail.repo}</b>
        <span>·</span>
        <span className="inline-flex items-center gap-1"><MessageSquare className="size-3.5" /> {detail.comments}</span>
        <span>·</span>
        <span>updated {timeAgo(detail.updatedAt)}</span>
        <span className="ml-1">{statusLine}</span>
      </p>

      {foreign && (
        <div className="-mt-2 mb-5 flex flex-wrap items-center gap-2 text-[13px] text-muted">
          <span className="inline-flex items-center gap-1.5">
            <Languages className="size-3.5" /> Written in {languageName(detail.lang)}
          </span>
          {tr?.result ? (
            <>
              <span className="text-ai-text">✦ {tr.showOriginal ? "Original text" : "Translated to English by AI"}</span>
              <button
                type="button"
                onClick={() => setTranslation({ ...tr, showOriginal: !tr.showOriginal })}
                className="cursor-pointer font-medium text-brand-text hover:underline"
              >
                {tr.showOriginal ? "Show English" : "Show original"}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={translate}
              disabled={tr?.loading}
              className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full bg-ai-soft px-3 text-xs font-semibold text-ai-text transition-opacity hover:opacity-80 disabled:cursor-wait"
            >
              {tr?.loading ? <LoaderCircle className="size-3.5 animate-spin" /> : <span aria-hidden="true">✦</span>}
              {tr?.loading ? "Translating…" : "Translate to English"}
            </button>
          )}
        </div>
      )}

      {detail.source === "fallback" && (
        <p className="mb-5 flex items-start gap-2 rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-muted">
          <Info className="mt-0.5 size-4 shrink-0 text-ai-text" /> Showing a saved copy of this issue. GitHub is unavailable right now.
        </p>
      )}

      <div className="grid grid-cols-1 gap-6 min-[1100px]:grid-cols-[minmax(0,1fr)_290px]">
        {/* Right sidebar (shown first on phones so Save is easy to reach) */}
        <aside className="min-w-0 space-y-3.5 min-[1100px]:order-2">
          <Panel title="Difficulty">
            <div className="flex flex-wrap items-center gap-1.5">
              {difficulty && <DifficultyBadge info={difficulty} level={level} />}
              {fits && <FitsChip />}
            </div>
            {difficulty?.reason && <p className="mt-2 text-[13px] leading-relaxed text-muted">{difficulty.reason}</p>}
            {difficulty?.estimatedHours !== undefined && (
              <p className="mt-1 text-[13px] text-muted">About {difficulty.estimatedHours} hour{difficulty.estimatedHours === 1 ? "" : "s"} for you</p>
            )}
          </Panel>

          <FriendlinessPanel repo={`${detail.owner}/${detail.repo}`} />

          <Panel title="Your journey">
            {savedItem ? (
              <>
                <Dropdown<JourneyStatus>
                  label="Journey status"
                  value={savedItem.status}
                  options={(Object.keys(STATUS_LABELS) as JourneyStatus[]).map((s) => ({ value: s, label: STATUS_LABELS[s] }))}
                  display={`Status: ${STATUS_LABELS[savedItem.status]}`}
                  className="w-full justify-between"
                  onChange={(status) => {
                    // setIssueStatus also handles the level-up + confetti when set to Merged
                    if (!setIssueStatus(detail.key, status)) toast(`Status: ${STATUS_LABELS[status]}`);
                  }}
                />
                <p className="mt-2 text-[13px] text-muted">
                  Checklist {checklistDone(savedItem)} of {CHECKLIST_STEPS.length}
                </p>
              </>
            ) : (
              <button type="button" onClick={save} className={buttonClass("primary", "md", "w-full")}>
                <Bookmark className="size-4" /> Save to Journey
              </button>
            )}
            <a href={detail.url} target="_blank" rel="noreferrer" className={buttonClass("secondary", "md", "mt-2.5 w-full")}>
              <GithubIcon /> Open on GitHub <ExternalLink className="size-3.5" />
            </a>
          </Panel>

          <div className="hidden space-y-3.5 min-[1100px]:block">
            {repoPanel}
            {detail.labels.length > 0 && (
              <Panel title="Labels">
                <div className="flex flex-wrap gap-1.5">
                  {detail.labels.map((l) => (
                    <Pill key={l.name}>{l.name}</Pill>
                  ))}
                </div>
              </Panel>
            )}
          </div>
        </aside>

        {/* Left: tabs */}
        <div className="min-w-0 min-[1100px]:order-1">
          <div role="tablist" aria-label="Issue sections" className="no-scrollbar mb-4 flex gap-0.5 overflow-x-auto border-b border-border min-[760px]:gap-1">
            {TABS.map((t, i) => {
              const on = tab === t.id;
              return (
                <button
                  key={t.id}
                  ref={(el) => {
                    tabRefs.current[t.id] = el;
                  }}
                  id={`tab-${t.id}`}
                  role="tab"
                  type="button"
                  aria-selected={on}
                  aria-controls={`panel-${t.id}`}
                  tabIndex={on ? 0 : -1}
                  onClick={() => setTab(t.id)}
                  onKeyDown={(e) => onTabKey(e, i)}
                  className={`relative h-10 shrink-0 cursor-pointer whitespace-nowrap px-2 text-[13px] transition-colors min-[760px]:px-3 min-[760px]:text-sm focus-visible:outline-offset-[-2px] ${
                    on ? "font-bold text-ink" : "font-medium text-muted hover:text-ink"
                  }`}
                >
                  {t.ai && <span className="mr-1 text-ai-text" aria-hidden="true">✦</span>}
                  {t.label}
                  {t.id === "checklist" && savedItem && (
                    <span className="ml-1.5 rounded-[5px] bg-surface-2 px-1.5 font-mono text-[11px] font-semibold text-muted">
                      {checklistDone(savedItem)}/{CHECKLIST_STEPS.length}
                    </span>
                  )}
                  {on && <span className="absolute inset-x-2 -bottom-px h-[3px] rounded-t bg-brand" aria-hidden="true" />}
                </button>
              );
            })}
          </div>

          {/* All tabs stay mounted, so the explanation and the chat are kept when switching */}
          <div id="panel-overview" role="tabpanel" aria-labelledby="tab-overview" hidden={tab !== "overview"} className="space-y-4">
            <Panel
              title={shown ? "Issue (translated to English)" : "Original issue"}
              action={<span className="text-xs text-muted">by @{detail.author} · {timeAgo(detail.createdAt)}</span>}
            >
              {shown?.body || detail.body ? <Markdown>{shown?.body || detail.body}</Markdown> : <p className="text-sm text-muted">No description.</p>}
            </Panel>
            <div className="space-y-4 min-[1100px]:hidden">
              {repoPanel}
              {detail.labels.length > 0 && (
                <Panel title="Labels">
                  <div className="flex flex-wrap gap-1.5">
                    {detail.labels.map((l) => (
                      <Pill key={l.name}>{l.name}</Pill>
                    ))}
                  </div>
                </Panel>
              )}
            </div>
          </div>
          <div id="panel-explain" role="tabpanel" aria-labelledby="tab-explain" hidden={tab !== "explain"}>
            <Explainer owner={detail.owner} repo={detail.repo} number={detail.number} level={level} language={language} answerLanguage={answerIn} weakTopics={weak} />
          </div>
          <div id="panel-checklist" role="tabpanel" aria-labelledby="tab-checklist" hidden={tab !== "checklist"}>
            <PrChecklist detail={detail} username={profile?.githubUsername} difficulty={difficulty} onShowExplainer={() => setTab("explain")} />
          </div>
          <div id="panel-ask" role="tabpanel" aria-labelledby="tab-ask" hidden={tab !== "ask"}>
            <AskAi owner={detail.owner} repo={detail.repo} number={detail.number} level={level} language={language} answerLanguage={answerIn} weakTopics={weak} />
          </div>
        </div>
      </div>
    </div>
  );
}

function DetailSkeleton({ crumbs }: { crumbs: { label: string; href?: string }[] }) {
  return (
    <div aria-label="Loading issue">
      <PageHeader crumbs={crumbs} title={<Skeleton className="h-7 w-3/4" />} />
      <div className="grid grid-cols-1 gap-6 min-[1100px]:grid-cols-[minmax(0,1fr)_290px]">
        <div className="rounded-xl border border-border bg-surface">
          <CursorLoader label="Loading the issue…" className="py-24" />
        </div>
        <div className="hidden space-y-3.5 min-[1100px]:block">
          <Skeleton className="h-28 rounded-xl" />
          <Skeleton className="h-32 rounded-xl" />
        </div>
      </div>
    </div>
  );
}
