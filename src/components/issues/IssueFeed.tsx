"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Info, LoaderCircle, RefreshCw, X } from "lucide-react";
import { buttonClass, EmptyState, ErrorState } from "@/components/ui";
import { CursorDot } from "@/components/Logo";
import { Dropdown, Switch } from "@/components/Dropdown";
import { useToast } from "@/components/Toast";
import { IssueList, IssueRow, IssueRowSkeleton } from "./IssueRow";
import { saveIssue, unsaveIssue, useProfile, useSavedIssues } from "@/lib/profile";
import { useAiDifficulty } from "@/lib/useAiDifficulty";
import { useRepoHealth } from "@/lib/useRepoHealth";
import { FRIENDLY_MIN } from "@/lib/friendliness";
import { fitsLevel, weakTopics } from "@/lib/levels";
import { estimateDifficulty } from "@/lib/difficulty";
import { publishFeed } from "@/lib/feedStore";
import { KEYS, readJSON, writeJSON } from "@/lib/storage";
import { DOMAINS } from "@/lib/constants";
import { ISSUE_LANGUAGES, languageName, matchesIssueLanguage, toIssueLanguage, type IssueLanguage } from "@/lib/issueLanguages";
import type { Difficulty, FeedIssue, IssuesResponse } from "@/lib/types";
import fallbackIssues from "@/data/fallback-issues.json";

const NO_ISSUES: FeedIssue[] = [];

type DifficultyFilter = "All" | Difficulty;
type Sort = "updated" | "stars" | "comments";
const SORT_LABELS: Record<Sort, string> = { updated: "Updated", stars: "Stars", comments: "Fewest comments" };
// Filters live in the URL (?lang=&domain=&diff=&fits=1&friendly=1&sort=&ilang=&repo=) and are remembered in localStorage.
// "lang" is the programming language; "ilang" is the human language the issue is written in.
const FILTER_PARAMS = ["lang", "domain", "diff", "fits", "friendly", "sort", "ilang"] as const;

interface FeedState {
  key: string; // which filters these results belong to
  issues: FeedIssue[];
  page: number;
  hasMore: boolean;
  totalCount: number;
  source: "live" | "fallback";
  note?: string;
  error?: string;
  otherLanguageCount?: number; // hidden because they're in another language
}

// Used only if our own server can't be reached at all (keeps the demo alive).
function localFallback(key: string, language: string, issueLang: IssueLanguage): FeedState {
  const all = (fallbackIssues as FeedIssue[]).map((i) => ({ ...i, difficulty: estimateDifficulty(i) }));
  const same = all.filter((i) => i.repoLanguage?.toLowerCase() === language.toLowerCase());
  const issues = (same.length ? same : all).filter((i) => matchesIssueLanguage(i.lang, issueLang));
  return {
    key,
    issues,
    page: 1,
    hasMore: false,
    totalCount: issues.length,
    source: "fallback",
    note: "Showing saved examples. We couldn't reach the server.",
  };
}

async function fetchIssues(f: { language: string; domain: string; repo: string; issueLang: IssueLanguage }, page: number) {
  const qs = new URLSearchParams({ languages: f.language, domain: f.domain, page: String(page), issueLang: f.issueLang });
  if (f.repo) qs.set("repo", f.repo);
  const res = await fetch(`/api/issues?${qs}`);
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  return (await res.json()) as IssuesResponse;
}

export function IssueFeed() {
  const profile = useProfile();
  const saved = useSavedIssues();
  const router = useRouter();
  const params = useSearchParams();
  const toast = useToast();
  const repo = params.get("repo") ?? "";

  const [feed, setFeed] = useState<FeedState | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [retry, setRetry] = useState(0);

  // No profile → send to onboarding with a friendly message
  useEffect(() => {
    if (profile === null) router.replace("/onboarding?from=issues");
  }, [profile, router]);

  // Coming back to /issues with no filters in the URL: bring back the last ones used
  useEffect(() => {
    if (repo || FILTER_PARAMS.some((p) => params.has(p))) return;
    const last = readJSON<Record<string, string> | null>(KEYS.issueFilters, null);
    if (last && Object.keys(last).length) router.replace(`/issues?${new URLSearchParams(last)}`, { scroll: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const languages = profile?.languages.map((l) => l.name) ?? [];
  const domainOptions = profile
    ? [...new Set([...profile.domains.filter((d) => d !== "Any"), "Any", ...DOMAINS])]
    : DOMAINS;

  const langParam = params.get("lang");
  const diffParam = params.get("diff");
  const sortParam = params.get("sort");
  // Default issue language comes from the Skill Profile (English if not set)
  const profileIssueLang = toIssueLanguage(profile?.issueLanguage);
  const filters = {
    language: langParam && languages.includes(langParam) ? langParam : (languages[0] ?? ""),
    domain: params.get("domain") ?? profile?.domains[0] ?? "Any",
    difficulty: (["Easy", "Medium", "Hard"].includes(diffParam ?? "") ? diffParam : "All") as DifficultyFilter,
    fitsOnly: params.get("fits") === "1",
    friendlyOnly: params.get("friendly") === "1",
    sort: (sortParam && sortParam in SORT_LABELS ? sortParam : "updated") as Sort,
    issueLang: params.has("ilang") ? toIssueLanguage(params.get("ilang")) : profileIssueLang,
  };

  /** Change filters: update the URL and remember them for next time. */
  function setFilters(patch: Partial<typeof filters>, opts: { clearRepo?: boolean } = {}) {
    const f = { ...filters, ...patch };
    const remembered: Record<string, string> = { lang: f.language, domain: f.domain };
    if (f.difficulty !== "All") remembered.diff = f.difficulty;
    if (f.fitsOnly) remembered.fits = "1";
    if (f.friendlyOnly) remembered.friendly = "1";
    if (f.sort !== "updated") remembered.sort = f.sort;
    if (f.issueLang !== profileIssueLang) remembered.ilang = f.issueLang; // only remember a change from the profile default
    writeJSON(KEYS.issueFilters, remembered);
    const qs = new URLSearchParams(remembered);
    if (repo && !opts.clearRepo) qs.set("repo", repo);
    router.replace(`/issues?${qs}`, { scroll: false });
  }

  const levelFor = (lang: string) => profile?.languages.find((l) => l.name === lang)?.level ?? 1;
  const level = levelFor(filters.language);

  // The server needs language + domain + issue language (+ repo). Difficulty, "fits" and sort run in the browser.
  const query = { language: filters.language, domain: filters.domain, repo, issueLang: filters.issueLang };
  const key = `${filters.language}|${filters.domain}|${repo}|${filters.issueLang}|${retry}`;

  useEffect(() => {
    if (!filters.language) return;
    let cancelled = false;
    fetchIssues(query, 1)
      .then((data) => {
        if (cancelled) return;
        setFeed({ key, ...data, issues: data.issues });
      })
      .catch(() => {
        if (!cancelled) setFeed(localFallback(key, filters.language, filters.issueLang));
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const loading = !feed || feed.key !== key;
  const weak = weakTopics(profile?.languages.find((l) => l.name === filters.language)?.skillCheck);
  const ai = useAiDifficulty(loading ? NO_ISSUES : feed.issues, level, weak);

  async function loadMore() {
    if (!feed) return;
    setLoadingMore(true);
    try {
      const data = await fetchIssues(query, feed.page + 1);
      setFeed((prev) => {
        if (!prev || prev.key !== key) return prev;
        const ids = new Set(prev.issues.map((i) => i.id));
        return {
          ...prev,
          issues: [...prev.issues, ...data.issues.filter((i) => !ids.has(i.id))],
          page: data.page,
          hasMore: data.hasMore,
          otherLanguageCount: (prev.otherLanguageCount ?? 0) + (data.otherLanguageCount ?? 0),
        };
      });
    } catch {
      toast("Couldn't load more right now", "info");
    } finally {
      setLoadingMore(false);
    }
  }

  const savedKeys = new Set((saved ?? []).map((s) => s.key));
  function toggleSave(issue: FeedIssue) {
    if (savedKeys.has(issue.key)) {
      unsaveIssue(issue.key);
      toast("Removed from Journey", "info");
    } else {
      saveIssue(issue, ai.get(issue));
      toast("Saved to Journey");
    }
  }

  const byDifficulty = (loading ? [] : feed.issues).filter((i) => {
    const d = ai.get(i);
    if (filters.difficulty !== "All" && d?.level !== filters.difficulty) return false;
    if (filters.fitsOnly && !(d && fitsLevel(d.level, level))) return false;
    return true;
  });
  // Repo friendliness, only for the repos in this list (the server caches each repo for 6 hours)
  const health = useRepoHealth(byDifficulty.map((i) => `${i.owner}/${i.repo}`));
  const visible = filters.friendlyOnly
    ? byDifficulty.filter((i) => (health.get(`${i.owner}/${i.repo}`)?.score ?? -1) >= FRIENDLY_MIN)
    : byDifficulty;
  const checkingFriendly = filters.friendlyOnly && health.pending && visible.length === 0;
  if (filters.sort === "stars") visible.sort((a, b) => b.repoStars - a.repoStars);
  if (filters.sort === "comments") visible.sort((a, b) => a.comments - b.comments);

  // Sidebar counter + ⌘K search use the latest list
  const visibleCount = loading ? -1 : visible.length;
  useEffect(() => {
    if (!loading && feed) publishFeed(visibleCount, feed.issues);
  }, [loading, feed, visibleCount]);

  if (!profile) {
    return (
      <IssueList>
        {[0, 1, 2, 3].map((i) => (
          <IssueRowSkeleton key={i} />
        ))}
      </IssueList>
    );
  }

  return (
    <div>
      {/* Filter bar */}
      <div className="mb-3.5 flex flex-wrap items-center gap-2">
        <Dropdown
          label="Language"
          value={filters.language}
          options={languages.map((l) => ({ value: l, label: `${l} · LV ${levelFor(l)}` }))}
          display={filters.language}
          onChange={(language) => setFilters({ language })}
        />
        <Dropdown
          label="Domain"
          value={filters.domain}
          options={domainOptions.map((d) => ({ value: d, label: d }))}
          display={`Domain: ${filters.domain}`}
          onChange={(domain) => setFilters({ domain })}
        />
        <Dropdown<DifficultyFilter>
          label="Difficulty"
          value={filters.difficulty}
          options={(["All", "Easy", "Medium", "Hard"] as DifficultyFilter[]).map((d) => ({ value: d, label: d === "All" ? "Any difficulty" : d }))}
          display={filters.difficulty === "All" ? "Difficulty" : filters.difficulty}
          onChange={(difficulty) => setFilters({ difficulty })}
        />
        <Dropdown<Sort>
          label="Sort"
          value={filters.sort}
          options={(Object.keys(SORT_LABELS) as Sort[]).map((s) => ({ value: s, label: SORT_LABELS[s] }))}
          display={`Sort: ${SORT_LABELS[filters.sort]}`}
          onChange={(sort) => setFilters({ sort })}
        />
        <Dropdown<IssueLanguage>
          label="Issue language"
          value={filters.issueLang}
          options={ISSUE_LANGUAGES.map((l) => ({ value: l.code, label: l.label }))}
          display={filters.issueLang === "any" ? "Any language" : `In ${languageName(filters.issueLang)}`}
          onChange={(issueLang) => setFilters({ issueLang })}
        />
        <span className="flex flex-wrap items-center gap-x-4 gap-y-2 min-[760px]:ml-auto">
          <Switch label="Friendly repos only" checked={filters.friendlyOnly} onChange={(friendlyOnly) => setFilters({ friendlyOnly })} />
          <Switch label="Fits my level" checked={filters.fitsOnly} onChange={(fitsOnly) => setFilters({ fitsOnly })} />
        </span>
      </div>

      {repo && (
        <div className="mb-3 flex flex-wrap items-center gap-2 text-sm text-muted">
          Showing issues in
          <button
            type="button"
            onClick={() => setFilters({}, { clearRepo: true })}
            className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full bg-ai-soft px-2.5 font-mono text-xs font-semibold text-ai-text"
            aria-label={`Stop filtering by ${repo}`}
          >
            {repo} <X className="size-3" />
          </button>
        </div>
      )}

      {/* Notes (fallback data, domain fallback) */}
      {!loading && feed.note && (
        <div className="mb-3 flex items-start gap-2.5 rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-muted">
          <Info className="mt-0.5 size-4 shrink-0 text-ai-text" />
          <span className="flex-1">{feed.note}</span>
          {feed.source === "fallback" && (
            <button type="button" onClick={() => setRetry((r) => r + 1)} className="inline-flex cursor-pointer items-center gap-1 font-medium text-brand-text hover:underline">
              <RefreshCw className="size-3.5" /> Retry
            </button>
          )}
        </div>
      )}

      {/* List */}
      {loading || checkingFriendly ? (
        <IssueList head={<span className="flex items-center gap-2"><CursorDot /> {loading ? "Finding issues that fit you…" : "Checking which repos are friendly…"}</span>}>
          {[0, 1, 2, 3, 4].map((i) => (
            <IssueRowSkeleton key={i} />
          ))}
        </IssueList>
      ) : feed.error ? (
        <ErrorState message={feed.error} onRetry={() => setRetry((r) => r + 1)} />
      ) : visible.length === 0 && feed.issues.length === 0 && filters.issueLang !== "any" && (feed.otherLanguageCount ?? 0) > 0 ? (
        <EmptyState
          title={`No beginner issues written in ${languageName(filters.issueLang)} here right now`}
          text={`${feed.otherLanguageCount} issue${feed.otherLanguageCount === 1 ? " is" : "s are"} written in other languages.${feed.hasMore ? " Load more to look further, or show" : " Show"} all languages to see them.`}
          action={
            <button type="button" onClick={() => setFilters({ issueLang: "any" })} className={buttonClass("secondary", "sm")}>
              Show all languages
            </button>
          }
        />
      ) : visible.length === 0 ? (
        <FeedEmpty
          hasHidden={feed.issues.length > 0}
          repo={repo}
          onReset={() => setFilters({ domain: "Any", difficulty: "All", fitsOnly: false, friendlyOnly: false }, { clearRepo: Boolean(repo && feed.issues.length === 0) })}
        />
      ) : (
        <IssueList
          head={
            <>
              <span>
                <span className="font-semibold text-ink">{visible.length}</span> issue{visible.length === 1 ? "" : "s"}
                {filters.issueLang === "any" ? (
                  <> · all free to take</>
                ) : (
                  <>
                    {" "}· {languageName(filters.issueLang)} only ·{" "}
                    <button
                      type="button"
                      onClick={() => setFilters({ issueLang: "any" })}
                      className="cursor-pointer font-medium text-brand-text hover:underline"
                    >
                      Show all languages
                    </button>
                  </>
                )}
                {feed.source === "live" && feed.totalCount > visible.length && (
                  <span className="hidden lg:inline"> · {feed.totalCount.toLocaleString("en-US")} {filters.language} beginner issues on GitHub</span>
                )}
              </span>
              <span className="flex items-center gap-2">
                {ai.pending ? (
                  <>
                    <CursorDot className="!size-2 !bg-ai" /> <span className="text-ai-text">✦ AI is rating difficulty…</span>
                  </>
                ) : feed.source === "live" ? (
                  "updated just now"
                ) : (
                  "saved examples"
                )}
              </span>
            </>
          }
        >
          {visible.map((issue, i) => (
            <IssueRow
              key={issue.id}
              index={i}
              issue={issue}
              difficulty={ai.get(issue)}
              level={level}
              saved={savedKeys.has(issue.key)}
              onToggleSave={() => toggleSave(issue)}
            />
          ))}
        </IssueList>
      )}

      {!loading && feed.hasMore && (
        <div className="mt-5 flex justify-center">
          <button type="button" onClick={loadMore} disabled={loadingMore} className={buttonClass("secondary", "md")}>
            {loadingMore && <LoaderCircle className="size-4 animate-spin" />}
            {loadingMore ? "Loading…" : "Load more"}
          </button>
        </div>
      )}
    </div>
  );
}

function FeedEmpty({ hasHidden, repo, onReset }: { hasHidden: boolean; repo: string; onReset: () => void }) {
  if (repo && !hasHidden) {
    return (
      <EmptyState
        title={`No free beginner issues in ${repo} right now`}
        text="They may all be assigned or already have a pull request. Check back soon, or look at all issues for your language."
        action={
          <>
            <button type="button" onClick={onReset} className={buttonClass("secondary", "sm")}>
              Show all my issues
            </button>
            <a href={`https://github.com/${repo}/issues`} target="_blank" rel="noreferrer" className={buttonClass("ghost", "sm")}>
              Open on GitHub
            </a>
          </>
        }
      />
    );
  }
  return (
    <EmptyState
      title="No issues match these filters"
      text={
        hasHidden
          ? "Some issues are hidden by your filters. Try turning off \"Fits my level\" or \"Friendly repos only\", or choosing any difficulty."
          : "Try a different domain or language. New beginner issues appear on GitHub every day."
      }
      action={
        <button type="button" onClick={onReset} className={buttonClass("secondary", "sm")}>
          Reset filters
        </button>
      }
    />
  );
}
