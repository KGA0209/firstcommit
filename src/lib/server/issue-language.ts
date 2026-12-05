// Finds the human language of an issue (English, Chinese, ...). Server only.
// Uses "eld", a small offline detector: no API, no cost, no network.
//
// How it decides:
//  1. Clean the text: drop code blocks, inline code, links, HTML, markdown and
//     template comments, so only the words a person wrote are left.
//  2. Script check: if most letters are not Latin (Chinese, Arabic, Cyrillic,
//     Devanagari, ...), the issue is not English.
//  3. Otherwise ask eld. If eld says English, or the text is full of common
//     English words, it's English.
//  4. Still unsure? Return "und" (unknown). The English feed keeps these, so we
//     never hide a good issue by mistake.

import { eld } from "eld/small";
import { UNSURE_LANG } from "@/lib/issueLanguages";

/** Title + the first ~500 characters of the body, without code, links or markdown. */
export function textForDetection(title: string, body: string | null | undefined) {
  const words = (body ?? "")
    .replace(/<!--[\s\S]*?-->/g, " ") // hidden template comments
    .replace(/```[\s\S]*?(```|$)/g, " ") // code blocks (also unclosed ones)
    .replace(/~~~[\s\S]*?(~~~|$)/g, " ")
    .replace(/^(?: {4}|\t).*$/gm, " ") // indented code
    .replace(/`[^`\n]*`/g, " ") // inline code
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ") // images
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1") // links: keep the link text
    .replace(/https?:\/\/\S+/g, " ") // bare URLs
    .replace(/<[^>]+>/g, " ") // HTML tags
    .replace(/(^|\s)[@#][\w-]+/g, " ") // @mentions and #123
    .replace(/\S+[/_=\\]\S*/g, " ") // paths, snake_case, key=value
    .replace(/\b\w+\.\w+\b/g, " ") // file.py, obj.method
    .replace(/[*_~|#>[\]()-]/g, " ") // leftover markdown symbols
    .replace(/\s+/g, " ")
    .trim();
  return `${title}. ${words.slice(0, 500)}`;
}

// Non-Latin scripts and the language we assume when eld isn't sure.
// Chinese/Japanese characters carry a whole word each, so they count 3x.
const SCRIPTS: { re: RegExp; lang: string; weight: number }[] = [
  { re: /[\p{Script=Hiragana}\p{Script=Katakana}]/gu, lang: "ja", weight: 3 },
  { re: /\p{Script=Han}/gu, lang: "zh", weight: 3 },
  { re: /\p{Script=Hangul}/gu, lang: "ko", weight: 2 },
  { re: /\p{Script=Cyrillic}/gu, lang: "ru", weight: 1 },
  { re: /\p{Script=Arabic}/gu, lang: "ar", weight: 1 },
  { re: /\p{Script=Devanagari}/gu, lang: "hi", weight: 1 },
  { re: /\p{Script=Bengali}/gu, lang: "bn", weight: 1 },
  { re: /\p{Script=Tamil}/gu, lang: "ta", weight: 1 },
  { re: /\p{Script=Telugu}/gu, lang: "te", weight: 1 },
  { re: /\p{Script=Thai}/gu, lang: "th", weight: 1 },
  { re: /\p{Script=Greek}/gu, lang: "el", weight: 1 },
  { re: /\p{Script=Hebrew}/gu, lang: "he", weight: 1 },
];

// Short words that are very common in English and rare in other languages.
const ENGLISH_WORDS = new Set(
  "the and is are to of for this that it with be should when not we you can have would from if or but there which will does has was were what how why they been these those then than into also only just about after before because all any some more its our your my it's don't doesn't can't isn't".split(" "),
);

const count = (text: string, re: RegExp) => text.match(re)?.length ?? 0;

/** ISO 639-1 code like "en", "zh", "pt", or "und" when we can't tell. */
export function detectIssueLanguage(title: string, body: string | null | undefined): string {
  const text = textForDetection(title, body);
  const latin = count(text, /\p{Script=Latin}/gu);

  // 1. Script check: mostly non-Latin letters → not English
  let top = { lang: "", score: 0 };
  for (const s of SCRIPTS) {
    const score = count(text, s.re) * s.weight;
    if (score > top.score) top = { lang: s.lang, score };
  }
  if (top.score > latin) {
    const r = eld.detect(text);
    // eld can tell apart languages that share a script (Russian/Ukrainian, Hindi/Marathi...)
    return r.isReliable() && r.language && r.language !== "en" ? r.language : top.lang;
  }

  // 2. Too few letters to judge (e.g. "Fix #12")
  if (latin < 12) return UNSURE_LANG;

  // 3. Mostly Latin letters: ask eld, and double-check with common English words
  const r = eld.detect(text);
  if (r.language === "en") return "en";
  const words = text.toLowerCase().match(/[a-z']+/g) ?? [];
  const englishShare = words.filter((w) => ENGLISH_WORDS.has(w)).length / Math.max(1, words.length);
  if (englishShare >= 0.12) return "en";
  if (r.isReliable() && r.language) return r.language;
  return UNSURE_LANG;
}
