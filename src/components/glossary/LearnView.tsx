"use client";

import { useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { EmptyState } from "@/components/ui";
import { GLOSSARY } from "@/lib/glossary";

/** Learn: the open-source words, searchable, one list. */
export function LearnView() {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  // Words whose name matches come first, then words that only mention it in the meaning/example
  const nameMatch = (t: (typeof GLOSSARY)[number]) => [t.term, ...t.aliases].some((s) => s.toLowerCase().includes(q));
  const textMatch = (t: (typeof GLOSSARY)[number]) => [t.meaning, t.example].some((s) => s.toLowerCase().includes(q));
  const terms = !q
    ? GLOSSARY
    : [...GLOSSARY.filter(nameMatch), ...GLOSSARY.filter((t) => !nameMatch(t) && textMatch(t))];

  return (
    <div>
      <label className="relative mb-4 block max-w-md">
        <span className="sr-only">Search the words</span>
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search words like fork, PR, merge…"
          className="h-10 w-full rounded-lg border border-border bg-surface pl-9 pr-3 text-sm text-ink outline-none transition-colors placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/40"
        />
      </label>

      {terms.length === 0 ? (
        <EmptyState
          title={`No word matches “${query}”`}
          text="Try a shorter word, or ask the AI on any issue page."
          action={
            <button type="button" onClick={() => setQuery("")} className="cursor-pointer text-sm font-medium text-brand-text hover:underline">
              Clear search
            </button>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-surface">
          <div className="flex justify-between border-b border-border bg-surface-2 px-4 py-2.5 text-[12.5px] text-muted">
            <span>
              <span className="font-semibold text-ink">{terms.length}</span> word{terms.length === 1 ? "" : "s"}
            </span>
            <span>simple English, one line each</span>
          </div>
          <dl>
            {terms.map((t, i) => (
              <div
                key={t.id}
                id={t.id}
                className="fc-row-in scroll-mt-20 border-b border-border px-4 py-3.5 last:border-b-0 target:bg-brand-soft min-[760px]:grid min-[760px]:grid-cols-[180px_1fr] min-[760px]:gap-4"
                style={{ "--i": i } as React.CSSProperties}
              >
                <dt className="font-mono text-[14.5px] font-extrabold tracking-[-0.3px]">{t.term}</dt>
                <dd className="mt-1 min-[760px]:mt-0">
                  <p className="text-sm leading-relaxed">{t.meaning}</p>
                  <p className="mt-1.5 font-mono text-[12.5px] leading-relaxed text-muted">
                    <span className="mr-2 select-none font-bold text-brand-text">e.g.</span>
                    {t.example}
                  </p>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      <p className="mt-6 text-sm text-muted">
        These words have a dotted underline around FirstCommit. Hover or tap one to see what it means. Ready?{" "}
        <Link href="/issues" className="font-medium text-brand-text hover:underline">Find your first issue</Link>.
      </p>
    </div>
  );
}
