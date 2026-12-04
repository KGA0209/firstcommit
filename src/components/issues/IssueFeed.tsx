"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Info, LoaderCircle, RefreshCw, SearchX, SlidersHorizontal, Sparkles, X } from "lucide-react";
import { buttonClass, ErrorState } from "@/components/ui";
import { useToast } from "@/components/Toast";
import { FilterPanel, type Filters } from "./FilterPanel";
import { IssueCard, IssueCardSkeleton } from "./IssueCard";
import { saveIssue, unsaveIssue, useProfile, useSavedIssues } from "@/lib/profile";
import { useAiDifficulty } from "@/lib/useAiDifficulty";
import { fitsLevel } from "@/lib/levels";
import { estimateDifficulty } from "@/lib/difficulty";
import { DOMAINS } from "@/lib/constants";
import type { FeedIssue, IssuesResponse } from "@/lib/types";
import fallbackIssues from "@/data/fallback-issues.json";

const NO_ISSUES: FeedIssue[] = [];

interface FeedState {
  key: string; // which filters these results belong to
  issues: FeedIssue[];
  page: number;
  hasMore: boolean;
  totalCount: number;
  source: "live" | "fallback";
  note?: string;
  error?: string;
}

// Used only if our own server can't be reached at all (keeps the demo alive).
function localFallback(key: string, language: string): FeedState {
  const all = (fallbackIssues as FeedIssue[]).map((i) => ({ ...i, difficulty: estimateDifficulty(i) }));
  const same = all.filter((i) => i.repoLanguage?.toLowerCase() === language.toLowerCase());
  const issues = same.length ? same : all;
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

async function fetchIssues(f: { language: string; domain: string; repo: string }, page: number) {
  const qs = new URLSearchParams({ languages: f.language, domain: f.domain, page: String(page) });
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

  // null = "use the default from the profile"
  const [picked, setPicked] = useState<Partial<Filters>>({});
  const [feed, setFeed] = useState<FeedState | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [retry, setRetry] = useState(0);
  const [sheetOpen, setSheetOpen] = useState(false);

  // No profile → send to onboarding with a friendly message
  useEffect(() => {
    if (profile === null) router.replace("/onboarding?from=issues");
  }, [profile, router]);

  const languages = profile?.languages.map((l) => l.name) ?? [];
  const domainOptions = profile
    ? [...new Set([...profile.domains.filter((d) => d !== "Any"), "Any", ...DOMAINS])]
    : DOMAINS;

  const filters: Filters = {
    language: picked.language ?? languages[0] ?? "",
    domain: picked.domain ?? profile?.domains[0] ?? "Any",
    difficulty: picked.difficulty ?? "All",
    fitsOnly: picked.fitsOnly ?? false,
  };
  const levelFor = (lang: string) => profile?.languages.find((l) => l.name === lang)?.level ?? 1;
  const level = levelFor(filters.language);

  // The server only needs language + domain (+ repo). Difficulty filters run in the browser.
  const key = `${filters.language}|${filters.domain}|${repo}|${retry}`;

  useEffect(() => {
    if (!filters.language) return;
    let cancelled = false;
    fetchIssues({ language: filters.language, domain: filters.domain, repo }, 1)
      .then((data) => {
        if (cancelled) return;
        setFeed({ key, ...data, issues: data.issues });
      })
      .catch(() => {
        if (!cancelled) setFeed(localFallback(key, filters.language));
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const loading = !feed || feed.key !== key;
  const ai = useAiDifficulty(loading ? NO_ISSUES : feed.issues, level);

  async function loadMore() {
    if (!feed) return;
    setLoadingMore(true);
    try {
      const data = await fetchIssues({ language: filters.language, domain: filters.domain, repo }, feed.page + 1);
      setFeed((prev) => {
        if (!prev || prev.key !== key) return prev;
        const ids = new Set(prev.issues.map((i) => i.id));
        return {
          ...prev,
          issues: [...prev.issues, ...data.issues.filter((i) => !ids.has(i.id))],
          page: data.page,
          hasMore: data.hasMore,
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

  const visible = (loading ? [] : feed.issues).filter((i) => {
    const d = ai.get(i);
    if (filters.difficulty !== "All" && d?.level !== filters.difficulty) return false;
    if (filters.fitsOnly && !(d && fitsLevel(d.level, level))) return false;
    return true;
  });

  if (!profile) {
    return (
      <div className="grid grid-cols-1 gap-4">
        {[0, 1, 2].map((i) => (
          <IssueCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  const panel = (
    <FilterPanel
      filters={filters}
      onChange={(f) => setPicked(f)}
      languages={languages}
      domains={domainOptions}
      levelFor={levelFor}
    />
  );

  const activeCount = (filters.difficulty !== "All" ? 1 : 0) + (filters.fitsOnly ? 1 : 0);

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[240px_1fr]">
      {/* Desktop filters */}
      <aside className="hidden lg:block">
        <div className="sticky top-24">{panel}</div>
      </aside>

      <div className="min-w-0">
        {/* Toolbar */}
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            className={buttonClass("secondary", "sm", "lg:hidden")}
          >
            <SlidersHorizontal className="size-3.5" /> Filters
            {activeCount > 0 && (
              <span className="grid size-4 place-items-center rounded-full bg-primary text-[10px] text-primary-fg">{activeCount}</span>
            )}
          </button>
          <span className="text-sm text-muted">
            {loading ? (
              "Finding issues…"
            ) : (
              <>
                <span className="text-fg">{visible.length}</span> shown
                {feed.source === "live" && feed.totalCount > 0 && (
                  <> · {feed.totalCount.toLocaleString("en-US")} {filters.language} beginner issues on GitHub</>
                )}
              </>
            )}
          </span>
          {!loading && ai.pending && (
            <span className="inline-flex items-center gap-1.5 text-xs text-muted">
              <Sparkles className="size-3.5 animate-pulse text-primary" /> AI is rating difficulty…
            </span>
          )}
          {repo && (
            <button
              type="button"
              onClick={() => router.replace("/issues")}
              className="ml-auto inline-flex h-7 items-center gap-1.5 rounded-full border border-accent/40 bg-accent/10 px-2.5 font-mono text-xs text-accent"
            >
              {repo} <X className="size-3" />
            </button>
          )}
        </div>

        {/* Notes (fallback data, domain fallback) */}
        {!loading && feed.note && (
          <div className="mb-4 flex items-start gap-2.5 rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-muted">
            <Info className="mt-0.5 size-4 shrink-0 text-accent" />
            <span className="flex-1">{feed.note}</span>
            {feed.source === "fallback" && (
              <button type="button" onClick={() => setRetry((r) => r + 1)} className="inline-flex items-center gap-1 text-accent hover:underline">
                <RefreshCw className="size-3.5" /> Retry
              </button>
            )}
          </div>
        )}

        {/* List */}
        {loading ? (
          <div className="grid grid-cols-1 gap-3">
            {[0, 1, 2, 3, 4].map((i) => (
              <IssueCardSkeleton key={i} />
            ))}
          </div>
        ) : feed.error ? (
          <ErrorState message={feed.error} onRetry={() => setRetry((r) => r + 1)} />
        ) : visible.length === 0 ? (
          <EmptyState
            hasHidden={feed.issues.length > 0}
            repo={repo}
            onReset={() => {
              setPicked({ language: filters.language, domain: "Any", difficulty: "All", fitsOnly: false });
              if (repo && feed.issues.length === 0) router.replace("/issues");
            }}
          />
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {visible.map((issue) => (
              <IssueCard
                key={issue.id}
                issue={issue}
                difficulty={ai.get(issue)}
                level={level}
                saved={savedKeys.has(issue.key)}
                onToggleSave={() => toggleSave(issue)}
              />
            ))}
          </div>
        )}

        {!loading && feed.hasMore && (
          <div className="mt-6 flex justify-center">
            <button type="button" onClick={loadMore} disabled={loadingMore} className={buttonClass("secondary", "md")}>
              {loadingMore && <LoaderCircle className="size-4 animate-spin" />}
              {loadingMore ? "Loading…" : "Load more"}
            </button>
          </div>
        )}
      </div>

      {/* Mobile filter sheet */}
      <AnimatePresence>
        {sheetOpen && (
          <>
            <motion.div
              className="fixed inset-0 z-[55] bg-black/60 lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSheetOpen(false)}
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Filters"
              className="fixed inset-x-0 bottom-0 z-[56] max-h-[85vh] overflow-y-auto rounded-t-2xl border-t border-border bg-surface p-5 pb-8 lg:hidden"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
            >
              <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-border-strong" />
              <div className="mb-5 flex items-center justify-between">
                <h2 className="font-semibold">Filters</h2>
                <button
                  type="button"
                  onClick={() => setSheetOpen(false)}
                  aria-label="Close filters"
                  className="grid size-8 place-items-center rounded-lg text-muted hover:bg-surface-2"
                >
                  <X className="size-4" />
                </button>
              </div>
              {panel}
              <button type="button" onClick={() => setSheetOpen(false)} className={buttonClass("primary", "md", "mt-6 w-full")}>
                Show issues
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

function EmptyState({ hasHidden, repo, onReset }: { hasHidden: boolean; repo: string; onReset: () => void }) {
  if (repo && !hasHidden) {
    return (
      <div className="flex flex-col items-center rounded-xl border border-dashed border-border-strong px-6 py-14 text-center">
        <span className="grid size-11 place-items-center rounded-full bg-surface-2 text-muted">
          <SearchX className="size-5" />
        </span>
        <h3 className="mt-4 font-semibold">No free beginner issues in {repo} right now</h3>
        <p className="mt-1 max-w-sm text-sm text-muted">
          They may all be assigned or already have a pull request. Check back soon, or look at all issues for your language.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <button type="button" onClick={onReset} className={buttonClass("primary", "sm")}>
            Show all my issues
          </button>
          <a href={`https://github.com/${repo}/issues`} target="_blank" rel="noreferrer" className={buttonClass("secondary", "sm")}>
            Open {repo.split("/")[1]} issues on GitHub
          </a>
        </div>
      </div>
    );
  }
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed border-border-strong px-6 py-14 text-center">
      <span className="grid size-11 place-items-center rounded-full bg-surface-2 text-muted">
        <SearchX className="size-5" />
      </span>
      <h3 className="mt-4 font-semibold">No issues match these filters</h3>
      <p className="mt-1 max-w-sm text-sm text-muted">
        {hasHidden
          ? "Some issues are hidden by your difficulty filters. Try turning off \"Fits my level only\" or choosing All."
          : "Try a different domain or language. New beginner issues appear on GitHub every day."}
      </p>
      <button type="button" onClick={onReset} className={buttonClass("secondary", "sm", "mt-5")}>
        Reset filters
      </button>
    </div>
  );
}
