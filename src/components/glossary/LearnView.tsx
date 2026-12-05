"use client";

import { useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { Chip, EmptyState, Panel } from "@/components/ui";
import { CATEGORIES, GLOSSARY, type GlossaryCategory, type GlossaryTerm } from "@/lib/glossary";

/** Learn: the open-source words, by category, searchable. */
export function LearnView() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<GlossaryCategory | "all">("all");
  const q = query.trim().toLowerCase();

  // Search works across all words; the chip narrows it to one category
  const inCategory = category === "all" ? GLOSSARY : GLOSSARY.filter((t) => t.category === category);
  // Words whose name matches come first, then words that only mention it in the meaning/example
  const nameMatch = (t: GlossaryTerm) => [t.term, ...t.aliases].some((s) => s.toLowerCase().includes(q));
  const textMatch = (t: GlossaryTerm) => [t.meaning, t.example].some((s) => s.toLowerCase().includes(q));
  const terms = !q ? inCategory : [...inCategory.filter(nameMatch), ...inCategory.filter((t) => !nameMatch(t) && textMatch(t))];

  // Group under category headings (in the CATEGORIES order)
  const groups = CATEGORIES.map((c) => ({ ...c, terms: terms.filter((t) => t.category === c.id) })).filter((g) => g.terms.length);

  return (
    <div>
      <label className="relative mb-3 block max-w-md">
        <span className="sr-only">Search the words</span>
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search words like fork, PR, rebase…"
          className="h-10 w-full rounded-lg border border-border bg-surface pl-9 pr-3 text-sm text-ink outline-none transition-colors placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/40"
        />
      </label>

      {/* Category chips (scroll sideways on phones) */}
      <div role="group" aria-label="Categories" className="no-scrollbar -mx-4 mb-4 flex gap-2 overflow-x-auto px-4 min-[760px]:mx-0 min-[760px]:flex-wrap min-[760px]:px-0">
        <span className="shrink-0">
          <Chip selected={category === "all"} onClick={() => setCategory("all")}>
            All <span className="font-mono text-xs opacity-70">{GLOSSARY.length}</span>
          </Chip>
        </span>
        {CATEGORIES.map((c) => (
          <span key={c.id} className="shrink-0">
            <Chip selected={category === c.id} onClick={() => setCategory(c.id)}>
              {c.label} <span className="font-mono text-xs opacity-70">{GLOSSARY.filter((t) => t.category === c.id).length}</span>
            </Chip>
          </span>
        ))}
      </div>

      {terms.length === 0 ? (
        <EmptyState
          title={`No word matches “${query}”`}
          text={category === "all" ? "Try a shorter word, or ask the AI on any issue page." : "Try a shorter word, or search in All categories."}
          action={
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setCategory("all");
              }}
              className="cursor-pointer text-sm font-medium text-brand-text hover:underline"
            >
              Clear search
            </button>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-surface">
          <div className="flex justify-between border-b border-border bg-surface-2 px-4 py-2.5 text-[12.5px] text-muted">
            <span>
              <span className="font-semibold text-ink">{terms.length}</span> term{terms.length === 1 ? "" : "s"}
            </span>
            <span>simple English, one line each</span>
          </div>
          {groups.map((g) => (
            <section key={g.id} aria-labelledby={`cat-${g.id}`} className="last:[&_dl>div:last-child]:border-b-0">
              <h2 id={`cat-${g.id}`} className="fc-label border-b border-border bg-bg/60 px-4 py-2">
                {g.label} <span className="font-normal">· {g.terms.length}</span>
              </h2>
              <dl>
                {g.terms.map((t, i) => (
                  <div
                    key={t.id}
                    id={t.id}
                    className="fc-row-in scroll-mt-20 border-b border-border px-4 py-3.5 target:bg-brand-soft min-[760px]:grid min-[760px]:grid-cols-[220px_1fr] min-[760px]:gap-4"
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
            </section>
          ))}
        </div>
      )}

      <FriendlinessCard />

      <p className="mt-6 text-sm text-muted">
        Many of these words have a dotted underline around FirstCommit. Hover or tap one to see what it means. Ready?{" "}
        <Link href="/issues" className="font-medium text-brand-text hover:underline">Find your first issue</Link>.
      </p>
    </div>
  );
}

const FACTORS = [
  { points: 30, name: "First-timers merged", text: "How many people got their very first PR merged here in the last 90 days." },
  { points: 25, name: "Merge speed", text: "How many days a PR usually waits before it's merged." },
  { points: 20, name: "Activity", text: "How recently the code was updated. Dead repos score 0." },
  { points: 15, name: "Helpful files", text: "A CONTRIBUTING guide, PR or issue templates, a code of conduct and a license." },
  { points: 10, name: "Good first issues", text: "How many beginner issues are open right now." },
];

/** "How the Friendliness Score works" (the popover's "How it works" link points here). */
function FriendlinessCard() {
  return (
    <section id="friendliness-score-card" className="mt-6 scroll-mt-20">
      <Panel title="How the Friendliness Score works" featured>
        <p className="text-sm leading-relaxed">
          Some repos reply to newcomers in a day; others never merge anything. The score (0–100) uses real GitHub data to show
          how likely a repo is to welcome and merge your first pull request.
        </p>
        <ul className="mt-3 divide-y divide-border rounded-lg border border-border">
          {FACTORS.map((f) => (
            <li key={f.name} className="flex gap-3 px-3 py-2.5 text-sm">
              <span className="w-14 shrink-0 whitespace-nowrap font-mono font-bold text-brand-text">{f.points} pts</span>
              <span>
                <b className="font-semibold">{f.name}:</b> <span className="text-muted">{f.text}</span>
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-[13px] leading-relaxed text-muted">
          Lots of pull requests left waiting for 30+ days take off up to 10 points. If GitHub can&apos;t tell us one of these,
          we score the rest. <b className="font-semibold text-ok-text">80+ Very friendly</b> · <b className="font-semibold text-ok-text">60+ Friendly</b> ·{" "}
          <b className="font-semibold text-med">40+ Okay</b> · <b className="font-semibold text-hard">below 40 Tough for beginners</b>.
        </p>
      </Panel>
    </section>
  );
}
