"use client";

import { LanguageDot } from "@/components/ui";
import type { Difficulty } from "@/lib/types";

export type DifficultyFilter = "All" | Difficulty;

export interface Filters {
  language: string;
  domain: string;
  difficulty: DifficultyFilter;
  fitsOnly: boolean;
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-2.5 text-xs font-medium uppercase tracking-wider text-muted">{title}</legend>
      {children}
    </fieldset>
  );
}

function Option({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`flex h-9 w-full items-center gap-2.5 rounded-lg px-3 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
        selected ? "bg-surface-2 text-fg" : "text-muted hover:bg-surface-2/60 hover:text-fg"
      }`}
    >
      {children}
    </button>
  );
}

export function FilterPanel({
  filters,
  onChange,
  languages,
  domains,
  levelFor,
}: {
  filters: Filters;
  onChange: (f: Filters) => void;
  languages: string[];
  domains: string[];
  levelFor: (lang: string) => number;
}) {
  const set = (patch: Partial<Filters>) => onChange({ ...filters, ...patch });

  return (
    <div className="space-y-7">
      <Group title="Language">
        <div className="space-y-0.5">
          {languages.map((l) => (
            <Option key={l} selected={filters.language === l} onClick={() => set({ language: l })}>
              <LanguageDot name={l} />
              <span className="flex-1">{l}</span>
              <span className="font-mono text-[11px] text-muted">Lv {levelFor(l)}</span>
            </Option>
          ))}
        </div>
      </Group>

      <Group title="Domain">
        <div className="flex flex-wrap gap-1.5">
          {domains.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => set({ domain: d })}
              aria-pressed={filters.domain === d}
              className={`h-8 rounded-full border px-3 text-[13px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                filters.domain === d
                  ? "border-primary/60 bg-primary/10 text-fg"
                  : "border-border text-muted hover:border-border-strong hover:text-fg"
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </Group>

      <Group title="Difficulty">
        <div className="grid grid-cols-4 gap-1 rounded-lg border border-border bg-bg p-1">
          {(["All", "Easy", "Medium", "Hard"] as DifficultyFilter[]).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => set({ difficulty: d })}
              aria-pressed={filters.difficulty === d}
              className={`h-7 rounded-md text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                filters.difficulty === d ? "bg-surface-2 text-fg shadow-sm" : "text-muted hover:text-fg"
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </Group>

      <label className="flex cursor-pointer items-start justify-between gap-3 rounded-lg border border-border bg-bg p-3">
        <span>
          <span className="block text-sm font-medium">Fits my level only</span>
          <span className="mt-0.5 block text-xs text-muted">Hide issues that are likely too hard right now.</span>
        </span>
        <input
          type="checkbox"
          checked={filters.fitsOnly}
          onChange={(e) => set({ fitsOnly: e.target.checked })}
          className="peer sr-only"
        />
        <span
          aria-hidden="true"
          className="relative mt-0.5 h-5 w-9 shrink-0 rounded-full bg-border transition-colors after:absolute after:left-0.5 after:top-0.5 after:size-4 after:rounded-full after:bg-white after:transition-transform peer-checked:bg-primary peer-checked:after:translate-x-4 peer-focus-visible:ring-2 peer-focus-visible:ring-accent"
        />
      </label>
    </div>
  );
}
