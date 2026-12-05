// The human language an issue is written in (English, Hindi, ...).
// Not the same as the programming language! Used by the "Issue language" filter
// and the Skill Profile. Safe to use in the browser and on the server.

export const ISSUE_LANGUAGES = [
  { code: "en", label: "English" },
  { code: "any", label: "Any language" },
  { code: "hi", label: "Hindi" },
  { code: "es", label: "Spanish" },
  { code: "pt", label: "Portuguese" },
  { code: "zh", label: "Chinese" },
  { code: "fr", label: "French" },
  { code: "de", label: "German" },
] as const;

export type IssueLanguage = (typeof ISSUE_LANGUAGES)[number]["code"];

/** Detection was unsure (very short or mixed text). We keep these issues in the English feed. */
export const UNSURE_LANG = "und";

/** Turn any value (URL param, old profile) into a valid choice. Default: English. */
export function toIssueLanguage(value: unknown): IssueLanguage {
  return ISSUE_LANGUAGES.some((l) => l.code === value) ? (value as IssueLanguage) : "en";
}

/** Does an issue written in `lang` belong in a feed filtered to `want`? */
export function matchesIssueLanguage(lang: string | undefined, want: IssueLanguage) {
  if (want === "any") return true;
  if (!lang || lang === UNSURE_LANG) return want === "en"; // when unsure, keep it in the English feed
  return lang === want;
}

/** "en" → "English", "ru" → "Russian" (any ISO 639-1 code). */
export function languageName(code: string | undefined) {
  const known = ISSUE_LANGUAGES.find((l) => l.code === code);
  if (known) return known.label;
  if (!code || code === UNSURE_LANG) return "Unknown";
  try {
    return new Intl.DisplayNames(["en"], { type: "language" }).of(code) ?? code;
  } catch {
    return code;
  }
}

/** The language the AI should answer in: the profile's issue language, or English. */
export function answerLanguage(choice: IssueLanguage | undefined) {
  return !choice || choice === "any" ? "en" : choice;
}
