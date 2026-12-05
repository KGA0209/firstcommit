"use client";

import { useEffect, useState } from "react";
import {
  FileCode,
  Info,
  Lightbulb,
  ListChecks,
  MessageCircleQuestionMark,
  RotateCw,
  Sparkles,
  Terminal,
} from "lucide-react";
import { ErrorState, Skeleton } from "@/components/ui";
import { CopyButton } from "@/components/CopyButton";
import { CursorDot } from "@/components/Logo";
import { Markdown } from "@/components/Markdown";
import { Glossed } from "@/components/Glossed";
import type { ExplainResponse } from "@/lib/types";
import { getAiCache, setAiCache } from "@/lib/aiCache";

const SOURCE_LABEL: Record<ExplainResponse["source"], string> = {
  ai: "AI explanation",
  saved: "Saved explanation",
  basic: "Basic guide",
};

function Section({
  icon: Icon,
  title,
  hint,
  index = 0,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  hint?: string;
  index?: number;
  children: React.ReactNode;
}) {
  return (
    <section className={`fc-step-in px-5 py-5 sm:px-6 ${index > 0 ? "border-t border-border" : ""}`} style={{ "--i": index } as React.CSSProperties}>
      <h3 className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-bold">
        <span className="grid size-7 place-items-center rounded-md bg-ai-soft text-ai-text">
          <Icon className="size-3.5" />
        </span>
        <Glossed text={title} />
        {hint && (
          <span className="text-xs font-normal text-muted">
            <Glossed text={hint} />
          </span>
        )}
      </h3>
      <div className="mt-3 pl-0 sm:pl-9">{children}</div>
    </section>
  );
}

export function Explainer({
  owner,
  repo,
  number,
  level,
  language,
  answerLanguage = "en",
  weakTopics = [],
}: {
  owner: string;
  repo: string;
  number: number;
  level: number;
  language: string;
  answerLanguage?: string; // "en" or the profile's issue language
  weakTopics?: string[]; // "needs practice" topics from the skill check, the AI goes slower on them
}) {
  const [data, setData] = useState<{ key: string; result?: ExplainResponse; error?: string } | null>(null);
  const [run, setRun] = useState(0); // 0 = first load, >0 = regenerate
  const [autoRetried, setAutoRetried] = useState(false);
  const weakKey = weakTopics.join("|");
  const key = `${owner}/${repo}#${number}:${level}:${answerLanguage}:${weakKey}:${run}`;
  // English answers with no weak topics keep the old key, so answers saved before are still used
  const cacheKey = `explain:${owner}/${repo}#${number}:${level}${answerLanguage === "en" ? "" : `:${answerLanguage}`}${weakKey ? `:${weakKey}` : ""}`.toLowerCase();

  useEffect(() => {
    let cancelled = false;
    // First load: use the answer saved in this browser, if any (saves AI quota)
    const cached = run === 0 ? getAiCache<ExplainResponse>(cacheKey) : undefined;
    if (cached) {
      queueMicrotask(() => !cancelled && setData({ key, result: cached }));
      return () => {
        cancelled = true;
      };
    }
    fetch("/api/ai/explain", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ owner, repo, number, level, language, answerLanguage, weakTopics, regenerate: run > 0 }),
    })
      .then(async (r) => {
        const body = await r.json();
        if (!r.ok) throw new Error(body.message ?? "We couldn't explain this issue right now.");
        return body as ExplainResponse;
      })
      .then((result) => {
        if (cancelled) return;
        if (result.source === "ai") setAiCache(cacheKey, result);
        setData({ key, result });
      })
      .catch((e: Error) => !cancelled && setData({ key, error: e.message }));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  // AI was busy: quietly try once more after a few seconds
  const busy = data?.key === key && data.result?.aiBusy;
  useEffect(() => {
    if (!busy || autoRetried) return;
    const t = setTimeout(() => {
      setAutoRetried(true);
      setRun((r) => r + 1);
    }, 8000);
    return () => clearTimeout(t);
  }, [busy, autoRetried]);

  const loading = !data || data.key !== key;
  const ex = !loading ? data.result?.explanation : undefined;

  return (
    <div id="explainer" className="retro scroll-mt-24 overflow-hidden rounded-xl bg-surface">
      <header className="flex flex-wrap items-center gap-3 border-b-2 border-outline bg-ai-soft px-5 py-4 sm:px-6">
        <span className="grid size-8 place-items-center rounded-lg bg-surface font-bold text-ai-text" aria-hidden="true">
          ✦
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-mono text-[15px] font-extrabold tracking-[-0.3px]">Explain this issue</h2>
          <p className="text-xs text-ink/80">
            {loading
              ? "Reading the issue, comments, README and CONTRIBUTING…"
              : data.result
                ? `${SOURCE_LABEL[data.result.source]} · written for Level ${level}`
                : "Something went wrong"}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setRun((r) => r + 1)}
          disabled={loading}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border-[1.5px] border-border bg-surface px-2.5 text-xs font-semibold text-ink transition-colors hover:border-ink disabled:opacity-50"
        >
          <RotateCw className="size-3.5" /> Regenerate
        </button>
      </header>

      {loading && (
        <div className="space-y-6 px-5 py-6 sm:px-6" aria-label="Loading explanation">
          <p className="flex items-center gap-2 text-sm text-muted">
            <CursorDot className="!bg-ai" /> ✦ Explaining in simple words…
          </p>
          {[0, 1, 2].map((i) => (
            <div key={i} className="space-y-2.5">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3.5 w-full" />
              <Skeleton className="h-3.5 w-11/12" />
              <Skeleton className="h-3.5 w-3/4" />
            </div>
          ))}
        </div>
      )}

      {!loading && data.error && (
        <div className="p-5">
          <ErrorState title="Couldn't explain this issue" message={data.error} onRetry={() => setRun((r) => r + 1)} />
        </div>
      )}

      {!loading && ex && (
        <>
          {data.result?.note && (
            <p className="flex items-start gap-2 bg-surface-2 px-5 py-2.5 text-xs text-muted sm:px-6">
              <Info className="mt-px size-3.5 shrink-0 text-ai-text" />
              <span>
                {data.result.note}
                {busy && !autoRetried && " Trying AI again in a few seconds…"}
              </span>
            </p>
          )}

          <Section icon={Sparkles} title="In simple words" index={0}>
            <p className="text-[15px] leading-relaxed">{ex.summary}</p>
          </Section>

          <Section icon={ListChecks} title="What to do" index={1}>
            <ol className="space-y-2.5">
              {ex.whatToDo.map((step, i) => (
                <li key={i} className="flex gap-3 text-sm leading-relaxed">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-surface-2 font-mono text-[11px] font-bold text-muted">
                    {i + 1}
                  </span>
                  <Markdown className="!text-sm">{step}</Markdown>
                </li>
              ))}
            </ol>
          </Section>

          <Section icon={FileCode} title="Files to look at" hint="Best guesses. Check before editing." index={2}>
            {ex.likelyFiles.length ? (
              <ul className="flex flex-wrap gap-2">
                {ex.likelyFiles.map((f) => (
                  <li key={f} className="rounded-md border border-border bg-surface-2 px-2 py-1 font-mono text-xs">{f}</li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted">Not sure yet. Search the code for words from the issue title.</p>
            )}
          </Section>

          {ex.conceptsToKnow.length > 0 && (
            <Section icon={Lightbulb} title="Concepts to know" index={3}>
              <ul className="grid gap-2 sm:grid-cols-2">
                {ex.conceptsToKnow.map((c) => (
                  <li key={c.name} className="rounded-lg border border-border bg-surface-2 p-3">
                    <p className="text-sm font-medium">{c.name}</p>
                    <p className="mt-1 text-xs leading-relaxed text-muted">{c.why}</p>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          <Section icon={Terminal} title="Setup steps" hint="From the README / CONTRIBUTING" index={4}>
            <ol className="list-decimal space-y-1.5 pl-5 text-sm leading-relaxed marker:text-muted">
              {ex.setupSteps.map((s, i) => (
                <li key={i}>
                  <Markdown className="!text-sm">{s}</Markdown>
                </li>
              ))}
            </ol>
          </Section>

          {ex.questionsForMaintainer.length > 0 && (
            <Section icon={MessageCircleQuestionMark} title="Ask the maintainer first" index={5}>
              <ul className="space-y-2">
                {ex.questionsForMaintainer.map((q) => (
                  <li key={q} className="flex items-start gap-2 rounded-lg border border-border bg-surface-2 py-2 pl-3 pr-1.5 text-sm">
                    <span className="flex-1 leading-relaxed">{q}</span>
                    <CopyButton text={q} label="Copy question" />
                  </li>
                ))}
              </ul>
            </Section>
          )}
        </>
      )}
    </div>
  );
}
