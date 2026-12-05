import type { QuizBank } from "@/lib/quiz";

// A tiny syntax highlighter for the skill check. It only colors 4 things
// (comments, strings, numbers, keywords), which is enough to make code easy to read.
// No library: one regex finds the next token, everything else stays plain text.

const KEYWORDS: Record<QuizBank["codeLang"], string[]> = {
  python: "def return if elif else for while in not and or is None True False class import from as try except finally raise with lambda pass break continue yield self async await global".split(" "),
  javascript: "const let var function return if else for of in while new class extends import export from default async await try catch finally throw typeof null undefined true false this switch case break continue".split(" "),
  typescript: "const let var function return if else for of in while new class extends implements import export from default async await try catch finally throw typeof null undefined true false this interface type enum readonly public private protected keyof as string number boolean void unknown any never".split(" "),
  java: "public private protected static final void class interface extends implements return if else for while new try catch finally throw throws import package int long double boolean char String null true false this var record switch case break continue default".split(" "),
  cpp: "int long double float char bool void auto const return if else for while class struct public private protected virtual override new delete true false nullptr using namespace include std template typename static unsigned size_t break continue".split(" "),
  go: "func package import return if else for range var const type struct interface map chan go defer select case switch default nil true false break continue make len append error string int bool".split(" "),
  text: [],
};

const COMMENT: Record<QuizBank["codeLang"], string> = {
  python: "#[^\\n]*",
  javascript: "\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/",
  typescript: "\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/",
  java: "\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/",
  cpp: "\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/|#include[^\\n]*",
  go: "\\/\\/[^\\n]*",
  text: "(?!)", // never matches
};

const STRING = "\"(?:\\\\.|[^\"\\\\\\n])*\"|'(?:\\\\.|[^'\\\\\\n])*'|`(?:\\\\.|[^`\\\\])*`";
const NUMBER = "\\b\\d+(?:\\.\\d+)?\\b";
const WORD = "\\b[A-Za-z_]\\w*\\b";

type Token = { text: string; kind?: "kw" | "str" | "num" | "com" };

export function tokenize(code: string, lang: QuizBank["codeLang"]): Token[] {
  if (lang === "text") return [{ text: code }];
  const keywords = new Set(KEYWORDS[lang]);
  // Comments first, so quotes inside a comment don't start a string
  const re = new RegExp(`(${COMMENT[lang]})|(${STRING})|(${NUMBER})|(${WORD})`, "g");
  const tokens: Token[] = [];
  let last = 0;
  for (const m of code.matchAll(re)) {
    const i = m.index ?? 0;
    if (i > last) tokens.push({ text: code.slice(last, i) });
    if (m[1]) tokens.push({ text: m[0], kind: "com" });
    else if (m[2]) tokens.push({ text: m[0], kind: "str" });
    else if (m[3]) tokens.push({ text: m[0], kind: "num" });
    else tokens.push({ text: m[0], kind: keywords.has(m[0]) ? "kw" : undefined });
    last = i + m[0].length;
  }
  if (last < code.length) tokens.push({ text: code.slice(last) });
  return tokens;
}

export function CodeBlock({ code, lang, label }: { code: string; lang: QuizBank["codeLang"]; label?: string }) {
  return (
    <pre className="code-block" aria-label={label} tabIndex={0}>
      <code>
        {tokenize(code, lang).map((t, i) => (t.kind ? <span key={i} className={`tok-${t.kind}`}>{t.text}</span> : t.text))}
      </code>
    </pre>
  );
}
