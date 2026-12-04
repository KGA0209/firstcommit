// Glossary tooltips.
//   <Term id="fork">fork</Term>      → one word with a dotted underline and a tooltip (see Term.tsx)
//   <Glossed text="Fork the repo" /> → finds glossary words in a sentence and adds tooltips
// Glossed has no state, so it can be used in server and client components.

import { TERM_PATTERN, termForWord } from "@/lib/glossary";
import { Term } from "./Term";

export { Term };

/** Adds tooltips to glossary words in plain text (only the first time each word appears). */
export function Glossed({ text }: { text: string }) {
  const parts: React.ReactNode[] = [];
  const used = new Set<string>();
  let last = 0;
  for (const match of text.matchAll(TERM_PATTERN)) {
    const term = termForWord(match[0]);
    if (!term || used.has(term.id) || match.index === undefined) continue;
    used.add(term.id);
    parts.push(text.slice(last, match.index));
    parts.push(
      <Term key={match.index} id={term.id}>
        {match[0]}
      </Term>,
    );
    last = match.index + match[0].length;
  }
  parts.push(text.slice(last));
  return <>{parts}</>;
}
