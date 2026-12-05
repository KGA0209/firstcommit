"use client";

// One glossary word with a dotted underline. Hover, focus or tap it to see the meaning.
// Uses the shared <Popover>, so the meaning is never cut off by a card or the screen edge.

import { Popover } from "@/components/Popover";
import { getTerm, type GlossaryTerm } from "@/lib/glossary";

export function Term({ id, term, children }: { id?: string; term?: GlossaryTerm; children: React.ReactNode }) {
  const t = term ?? (id ? getTerm(id) : undefined);
  if (!t) return <>{children}</>;

  return (
    <Popover
      width={260}
      decorative // screen readers get the sr-only meaning inside the word instead
      content={
        <span className="block text-xs">
          <span className="block font-semibold">{t.term}</span>
          <span className="mt-1 block text-muted">{t.meaning}</span>
        </span>
      }
    >
      {(props) => (
        <span
          {...props}
          tabIndex={0}
          className="cursor-help underline decoration-muted decoration-dotted underline-offset-[3px] focus-visible:rounded-sm"
        >
          {children}
          <span className="sr-only"> ({t.meaning})</span>
        </span>
      )}
    </Popover>
  );
}
