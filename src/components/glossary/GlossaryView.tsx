"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, SearchX } from "lucide-react";
import { GLOSSARY } from "@/lib/glossary";

export function GlossaryView() {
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
      <label className="relative block max-w-md">
        <span className="sr-only">Search the glossary</span>
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search words like fork, PR, merge…"
          className="h-11 w-full rounded-lg border border-border bg-surface pl-10 pr-3 text-sm text-fg outline-none transition-colors placeholder:text-muted focus:border-accent focus-visible:ring-2 focus-visible:ring-accent/40"
        />
      </label>

      {/* Quick jump letters (desktop only) */}
      {!q && (
        <nav aria-label="Jump to a word" className="mt-5 hidden flex-wrap gap-1.5 sm:flex">
          {GLOSSARY.map((t) => (
            <a key={t.id} href={`#${t.id}`} className="rounded-md border border-border px-2 py-1 text-xs text-muted transition-colors hover:border-border-strong hover:text-fg">
              {t.term.replace(/ \(.*\)/, "")}
            </a>
          ))}
        </nav>
      )}

      {terms.length === 0 ? (
        <div className="mt-8 flex flex-col items-center rounded-xl border border-dashed border-border px-6 py-14 text-center">
          <span className="mb-4 grid size-11 place-items-center rounded-full bg-surface-2 text-muted">
            <SearchX className="size-5" />
          </span>
          <h2 className="font-semibold">No word matches &ldquo;{query}&rdquo;</h2>
          <p className="mt-1 text-sm text-muted">Try a shorter word, or ask the AI on any issue page.</p>
          <button type="button" onClick={() => setQuery("")} className="mt-4 text-sm text-accent hover:underline">
            Clear search
          </button>
        </div>
      ) : (
        <dl className="mt-8 grid grid-cols-1 gap-3 md:grid-cols-2">
          {terms.map((t) => (
            <div key={t.id} id={t.id} className="scroll-mt-24 rounded-xl border border-border bg-surface p-5 target:border-primary/60">
              <dt className="font-semibold">{t.term}</dt>
              <dd className="mt-1.5 text-sm leading-relaxed text-muted">{t.meaning}</dd>
              <dd className="mt-3 rounded-lg border border-border bg-bg px-3 py-2 font-mono text-xs leading-relaxed text-fg">
                <span className="mr-2 select-none text-primary">e.g.</span>
                {t.example}
              </dd>
            </div>
          ))}
        </dl>
      )}

      <p className="mt-10 text-sm text-muted">
        You&apos;ll see a dotted underline on these words around FirstCommit. Hover or tap one to see what it means. Ready?{" "}
        <Link href="/issues" className="text-accent hover:underline">Find your first issue</Link>.
      </p>
    </div>
  );
}
