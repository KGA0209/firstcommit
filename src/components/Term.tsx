"use client";

// One glossary word with a dotted underline. Hover, focus or tap it to see the meaning.
// The tooltip is placed with "position: fixed" and kept inside the screen,
// so it is never cut off by a card edge or the side of a phone screen.

import { useEffect, useRef, useState } from "react";
import { getTerm, type GlossaryTerm } from "@/lib/glossary";

const WIDTH = 240;

export function Term({ id, term, children }: { id?: string; term?: GlossaryTerm; children: React.ReactNode }) {
  const t = term ?? (id ? getTerm(id) : undefined);
  const ref = useRef<HTMLSpanElement>(null);
  const [pos, setPos] = useState<{ left: number; top: number; below: boolean } | null>(null);

  // The tooltip doesn't move with the page, so hide it when the page scrolls
  useEffect(() => {
    if (!pos) return;
    const hide = () => setPos(null);
    window.addEventListener("scroll", hide, { passive: true, once: true });
    return () => window.removeEventListener("scroll", hide);
  }, [pos]);

  if (!t) return <>{children}</>;

  function open() {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    const left = Math.min(Math.max(8, r.left + r.width / 2 - WIDTH / 2), window.innerWidth - WIDTH - 8);
    const below = r.top < 130; // not enough room above: show it under the word
    setPos({ left, top: below ? r.bottom + 8 : r.top - 8, below });
  }
  const close = () => setPos(null);

  return (
    <span
      ref={ref}
      tabIndex={0}
      onMouseEnter={open}
      onMouseLeave={close}
      onFocus={open}
      onBlur={close}
      className="cursor-help underline decoration-muted/60 decoration-dotted underline-offset-[3px] outline-none focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-accent"
    >
      {children}
      <span className="sr-only"> ({t.meaning})</span>
      {pos && (
        // screen readers get the sr-only text above instead
        <span
          aria-hidden="true"
          className="pointer-events-none fixed z-[80] rounded-lg border border-border-strong bg-surface-2 p-3 text-left text-xs font-normal normal-case leading-relaxed tracking-normal text-fg no-underline shadow-xl"
          style={{ left: pos.left, top: pos.top, width: WIDTH, transform: pos.below ? undefined : "translateY(-100%)" }}
        >
          <span className="block font-semibold">{t.term}</span>
          <span className="mt-1 block text-muted">{t.meaning}</span>
        </span>
      )}
    </span>
  );
}
