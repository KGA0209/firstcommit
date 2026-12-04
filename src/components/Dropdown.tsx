"use client";

import { ChevronDown } from "lucide-react";

/**
 * A filter dropdown that looks like a small pill ("Domain: Web ▾").
 * It is a real <select> laid invisibly over the pill, so keyboard and
 * screen readers work exactly like a normal dropdown.
 */
export function Dropdown<T extends string>({
  label,
  value,
  options,
  onChange,
  display,
  className = "",
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  /** Text shown on the pill (defaults to the selected option's label) */
  display?: string;
  className?: string;
}) {
  const current = options.find((o) => o.value === value);
  return (
    <label
      className={`relative inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-surface pl-3 pr-2.5 text-[13px] font-medium text-ink transition-colors hover:border-ink has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand ${className}`}
    >
      <span className="truncate">{display ?? current?.label ?? label}</span>
      <ChevronDown className="size-3.5 shrink-0 text-muted" aria-hidden="true" />
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className="absolute inset-0 cursor-pointer appearance-none opacity-0"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

/** On/off switch (e.g. "Fits my level"). */
export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] text-muted">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span
        aria-hidden="true"
        className="relative h-[18px] w-8 shrink-0 rounded-full bg-border transition-colors after:absolute after:left-0.5 after:top-0.5 after:size-3.5 after:rounded-full after:bg-on-color after:shadow-sm after:transition-transform peer-checked:bg-ok peer-checked:after:translate-x-3.5 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand"
      />
      <span className="peer-checked:text-ink">{label}</span>
    </label>
  );
}
