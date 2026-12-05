"use client";

import { use, useMemo, useState } from "react";
import { browser } from "react-dom";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, LoaderCircle, Play, Search, Star } from "lucide-react";
import { buttonClass, Chip, LanguageDot, LevelBars } from "@/components/ui";
import { useToast } from "@/components/Toast";
import { GithubPreview } from "./GithubPreview";
import { SkillCheck } from "./SkillCheck";
import { SkillResult } from "./SkillResult";
import { DOMAINS, LANGUAGE_COLORS, LANGUAGES, SUBJECTS, YEARS } from "@/lib/constants";
import { ISSUE_LANGUAGES, toIssueLanguage, type IssueLanguage } from "@/lib/issueLanguages";
import { EXTRA_COUNT, MAIN_COUNT, QUIZ_BANK, QUIZ_LANGUAGES, READINESS_COUNT, type ReadinessResult, type SkillCheckResult } from "@/lib/quiz";
import { calcLevel, levelReason } from "@/lib/levels";
import { KEYS, readJSON } from "@/lib/storage";
import { saveProfile } from "@/lib/profile";
import type { GithubUserResponse, LanguageSkill, SkillProfile, Year } from "@/lib/types";

const STEPS = ["About you", "What you've studied", "Languages & domains", "Skill check"];

type GhState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "ok"; data: GithubUserResponse }
  | { status: "error"; message: string };

export function OnboardingForm() {
  // This form reads the saved profile from localStorage, so it only renders in the browser.
  use(browser("The form is pre-filled from your saved profile in localStorage."));

  const router = useRouter();
  const toast = useToast();
  // "Retake skill check" on the Profile page opens /onboarding?retake=1 → jump to the skill check
  const retake = useSearchParams().get("retake") === "1";

  // If a real profile exists, we are editing it. (When retaking, the demo profile counts too.)
  const [existing] = useState(() => {
    const p = readJSON<SkillProfile | null>(KEYS.profile, null);
    return p && (!p.isDemo || retake) ? p : null;
  });

  const [step, setStep] = useState(retake && existing ? 3 : 0);
  const [direction, setDirection] = useState(1);

  // Step 1
  const [name, setName] = useState(existing?.name ?? "");
  const [year, setYear] = useState<Year>(existing?.year ?? "1st year");
  const [username, setUsername] = useState(existing?.githubUsername ?? "");
  const [gh, setGh] = useState<GhState>({ status: "idle" });
  const [checkedUsername, setCheckedUsername] = useState("");

  // Step 2 + 3
  const [subjects, setSubjects] = useState<string[]>(existing?.subjects ?? []);
  const [languages, setLanguages] = useState<string[]>(existing?.languages.map((l) => l.name) ?? []);
  const [domains, setDomains] = useState<string[]>(existing?.domains ?? []);
  const [issueLanguage, setIssueLanguage] = useState<IssueLanguage>(toIssueLanguage(existing?.issueLanguage));
  const [repoCounts, setRepoCounts] = useState<Record<string, number>>(() =>
    Object.fromEntries((existing?.languages ?? []).map((l) => [l.name, l.repoCount ?? 0])),
  );

  // Step 4 (skill check)
  //   intro → running (main language + readiness) → result → (optional) extra language → result
  const [pickedQuizLang, setPickedQuizLang] = useState<string | null>(null);
  const [quizPhase, setQuizPhase] = useState<"intro" | "running" | "result" | "skipped">("intro");
  const [runLang, setRunLang] = useState<string | null>(null); // the language being checked right now
  const [checks, setChecks] = useState<Record<string, SkillCheckResult>>({}); // new results from this visit
  const [readiness, setReadiness] = useState<ReadinessResult | undefined>(existing?.readiness);
  const [runId, setRunId] = useState(0); // new id = new random questions
  const [nameError, setNameError] = useState(false);

  // The skill check uses the main language if we have questions for it.
  const mainLang = languages[0];
  const quizLang =
    pickedQuizLang ?? (mainLang && QUIZ_BANK[mainLang] ? mainLang : languages.find((l) => QUIZ_BANK[l]) ?? null);
  const isMainRun = runLang === quizLang;

  function startCheck(lang: string) {
    setRunLang(lang);
    setRunId((n) => n + 1);
    setQuizPhase("running");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // ---- GitHub lookup ----------------------------------------------------------
  async function checkGithub(value = username) {
    const u = value.trim().replace(/^@/, "");
    if (!u) {
      setGh({ status: "idle" });
      return;
    }
    if (gh.status === "loading" || (u === checkedUsername && gh.status === "ok")) return;
    setGh({ status: "loading" });
    setCheckedUsername(u);
    try {
      const res = await fetch(`/api/github/user?username=${encodeURIComponent(u)}`);
      const body = await res.json();
      if (!res.ok) {
        const message =
          body.error === "not_found"
            ? "We couldn't find that GitHub user. Check the spelling, or skip this step. It's optional."
            : body.error === "rate_limited"
              ? "GitHub is busy right now. You can skip this and pick your languages by hand."
              : "Couldn't load your GitHub profile right now. You can skip this step and pick languages by hand.";
        setGh({ status: "error", message });
        return;
      }
      const data = body as GithubUserResponse;
      setGh({ status: "ok", data });
      setRepoCounts(Object.fromEntries(data.languages.map((l) => [l.name, l.count])));
      // Pre-fill language chips from GitHub (keep anything already picked)
      setLanguages((prev) => [...new Set([...data.languages.map((l) => l.name), ...prev])]);
    } catch {
      setGh({ status: "error", message: "Couldn't reach the server. You can skip this step." });
    }
  }

  // ---- Helpers ----------------------------------------------------------------
  function toggle(list: string[], value: string) {
    return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
  }

  function toggleDomain(d: string) {
    if (d === "Any") return setDomains(domains.includes("Any") ? [] : ["Any"]);
    setDomains(toggle(domains.filter((x) => x !== "Any"), d));
  }

  function makeMain(lang: string) {
    setLanguages([lang, ...languages.filter((l) => l !== lang)]);
  }

  function go(to: number) {
    setDirection(to > step ? 1 : -1);
    setStep(to);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function next() {
    if (step === 0) {
      if (!name.trim()) {
        setNameError(true);
        return;
      }
      if (username.trim() && gh.status === "idle") checkGithub();
    }
    go(step + 1);
  }

  const canContinue =
    step === 0 ? name.trim().length > 0 : step === 2 ? languages.length > 0 : true;

  // ---- Final profile ----------------------------------------------------------
  const preview: LanguageSkill[] = useMemo(() => {
    const names = [...languages];
    // A language checked in the skill check is added to the profile if it isn't there yet
    for (const n of Object.keys(checks)) if (!names.includes(n)) names.push(n);
    return names.map((n) => {
      const old = existing?.languages.find((l) => l.name === n);
      const repoCount = repoCounts[n] ?? 0;
      // A new result replaces the old one; otherwise keep what was saved before
      const skillCheck = checks[n] ?? old?.skillCheck;
      const quizScore = skillCheck ? undefined : old?.quizScore; // old 5-question score, only until a new check
      const mergedCount = old?.mergedCount; // keep level-ups earned from merged PRs
      return {
        name: n,
        repoCount,
        skillCheck,
        quizScore,
        mergedCount,
        fromGithub: repoCount > 0,
        level: calcLevel({ repoCount, skillCheck, quizScore, year, mergedCount }),
      };
    });
  }, [languages, checks, repoCounts, year, existing]);

  function finish(href = retake ? "/profile" : "/issues") {
    const now = new Date().toISOString();
    const profile: SkillProfile = {
      name: name.trim(),
      githubUsername: gh.status === "ok" ? gh.data.login : username.trim() || undefined,
      avatarUrl: gh.status === "ok" ? gh.data.avatarUrl : existing?.avatarUrl,
      year,
      subjects,
      domains: domains.length ? domains : ["Any"],
      languages: preview,
      issueLanguage,
      readiness,
      isDemo: existing?.isDemo,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };
    if (saveProfile(profile)) {
      toast(existing ? "Profile updated" : "Profile saved");
      router.push(href);
    } else {
      toast("Couldn't save. Your browser may be blocking storage.", "info");
    }
  }

  const languageOptions = [...new Set([...languages, ...LANGUAGES, ...Object.keys(repoCounts)])];

  // ---- Render -----------------------------------------------------------------
  return (
    <div>
      {/* Progress indicator */}
      <ol className="mb-8 grid grid-cols-4 gap-2" aria-label="Progress">
        {STEPS.map((label, i) => (
          <li key={label} className="min-w-0">
            <div className={`h-1 rounded-full transition-colors ${i <= step ? "bg-brand" : "bg-border"}`} />
            <p
              className={`mt-2 hidden truncate text-xs sm:block ${i === step ? "text-ink" : "text-muted"}`}
              aria-current={i === step ? "step" : undefined}
            >
              <span className="font-mono">{i + 1}.</span> {label}
            </p>
          </li>
        ))}
      </ol>
      <p className="-mt-5 mb-6 text-xs text-muted sm:hidden">
        Step {step + 1} of 4 · {STEPS[step]}
      </p>

      <div className="overflow-hidden rounded-2xl border border-border bg-surface p-5 sm:p-8">
        <AnimatePresence mode="wait" custom={direction} initial={false}>
          <motion.div
            key={step}
            custom={direction}
            initial={{ opacity: 0, x: direction * 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -24 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            {step === 0 && (
              <section className="space-y-6">
                <header>
                  <h2 className="text-xl font-semibold">About you</h2>
                  <p className="mt-1 text-sm text-muted">Just the basics. Nothing leaves your browser except a GitHub lookup.</p>
                </header>

                <div>
                  <label htmlFor="name" className="text-sm font-medium">Your name</label>
                  <input
                    id="name"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setNameError(false);
                    }}
                    placeholder="e.g. Priya Sharma"
                    autoComplete="name"
                    aria-invalid={nameError}
                    className={`mt-2 h-11 w-full rounded-lg border bg-bg px-3.5 text-[15px] outline-none transition-colors placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/40 ${
                      nameError ? "border-hard" : "border-border"
                    }`}
                  />
                  {nameError && <p className="mt-1.5 text-sm text-hard">Please enter your name.</p>}
                </div>

                <div>
                  <p className="text-sm font-medium" id="year-label">Year in college</p>
                  <div role="radiogroup" aria-labelledby="year-label" className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {YEARS.map((y) => (
                      <button
                        key={y}
                        type="button"
                        role="radio"
                        aria-checked={year === y}
                        onClick={() => setYear(y)}
                        className={`h-10 rounded-lg border text-sm transition-all ${
                          year === y ? "border-brand bg-brand-soft text-ink" : "border-border bg-bg text-muted hover:text-ink"
                        }`}
                      >
                        {y}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="gh" className="text-sm font-medium">
                    GitHub username <span className="font-normal text-muted">(optional)</span>
                  </label>
                  <p className="mt-0.5 text-xs text-muted">We look at your public repos to guess your languages.</p>
                  <div className="mt-2 flex gap-2">
                    <div className="relative flex-1">
                      <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted">@</span>
                      <input
                        id="gh"
                        value={username}
                        onChange={(e) => {
                          setUsername(e.target.value);
                          if (gh.status !== "idle") setGh({ status: "idle" });
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            checkGithub();
                          }
                        }}
                        onBlur={() => username.trim() && checkGithub()}
                        placeholder="your-username"
                        autoCapitalize="none"
                        autoCorrect="off"
                        spellCheck={false}
                        className="h-11 w-full rounded-lg border border-border bg-bg pl-8 pr-3.5 font-mono text-sm outline-none transition-colors placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/40"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => checkGithub()}
                      disabled={!username.trim() || gh.status === "loading"}
                      className={buttonClass("secondary", "md", "h-11")}
                    >
                      {gh.status === "loading" ? <LoaderCircle className="size-4 animate-spin" /> : <Search className="size-4" />}
                      Check
                    </button>
                  </div>
                  <div className="mt-3" aria-live="polite">
                    {gh.status === "loading" && (
                      <div className="flex items-center gap-3 rounded-xl border border-border bg-bg/50 p-4">
                        <span className="skeleton size-11 rounded-full" />
                        <div className="flex-1 space-y-2">
                          <span className="skeleton block h-3 w-32" />
                          <span className="skeleton block h-3 w-48" />
                        </div>
                      </div>
                    )}
                    {gh.status === "ok" && <GithubPreview data={gh.data} />}
                    {gh.status === "error" && (
                      <p className="rounded-lg border border-transparent bg-med-soft px-3.5 py-3 text-sm text-ink">{gh.message}</p>
                    )}
                  </div>
                </div>
              </section>
            )}

            {step === 1 && (
              <section className="space-y-6">
                <header>
                  <h2 className="text-xl font-semibold">What you&apos;ve studied</h2>
                  <p className="mt-1 text-sm text-muted">Pick everything you&apos;ve covered in class or on your own. Skip if unsure.</p>
                </header>
                <div className="flex flex-wrap gap-2">
                  {SUBJECTS.map((s) => (
                    <Chip key={s} selected={subjects.includes(s)} onClick={() => setSubjects(toggle(subjects, s))}>
                      {subjects.includes(s) && <Check className="size-3.5 text-brand-text" />}
                      {s}
                    </Chip>
                  ))}
                </div>
              </section>
            )}

            {step === 2 && (
              <section className="space-y-8">
                <header>
                  <h2 className="text-xl font-semibold">Languages &amp; domains</h2>
                  <p className="mt-1 text-sm text-muted">
                    {gh.status === "ok"
                      ? "We pre-selected languages from your GitHub. Add or remove any."
                      : "Pick the languages you can read and write, even a little."}
                  </p>
                </header>

                <div>
                  <p className="text-sm font-medium">Languages</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {languageOptions.map((l) => (
                      <Chip
                        key={l}
                        selected={languages.includes(l)}
                        onClick={() => setLanguages(toggle(languages, l))}
                        dot={LANGUAGE_COLORS[l] ?? "var(--muted)"}
                      >
                        {l}
                        {repoCounts[l] > 0 && (
                          <span className="rounded bg-surface-2 px-1.5 font-mono text-[10px] text-muted">{repoCounts[l]} repos</span>
                        )}
                      </Chip>
                    ))}
                  </div>
                  {languages.length === 0 && <p className="mt-3 text-sm text-muted">Pick at least one language to continue.</p>}
                </div>

                {languages.length > 1 && (
                  <div>
                    <p className="text-sm font-medium">Main language</p>
                    <p className="mt-0.5 text-xs text-muted">We&apos;ll use this for your skill check and issue feed.</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {languages.map((l) => (
                        <button
                          key={l}
                          type="button"
                          onClick={() => makeMain(l)}
                          aria-pressed={mainLang === l}
                          className={`inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm transition-colors ${
                            mainLang === l ? "border-transparent bg-ai-soft text-ink" : "border-border text-muted hover:text-ink"
                          }`}
                        >
                          {mainLang === l ? <Star className="size-3.5 fill-ai text-ai-text" /> : <LanguageDot name={l} />}
                          {l}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <p className="text-sm font-medium">Domains you&apos;re curious about</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {DOMAINS.map((d) => (
                      <Chip key={d} selected={domains.includes(d)} onClick={() => toggleDomain(d)}>
                        {domains.includes(d) && <Check className="size-3.5 text-brand-text" />}
                        {d}
                      </Chip>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-sm font-medium">Show issues written in</p>
                  <p className="mt-1 text-[13px] text-muted">
                    Many GitHub issues are written in other spoken languages. We hide those unless you choose them.
                  </p>
                  <div role="group" aria-label="Issue language" className="mt-3 flex flex-wrap gap-2">
                    {ISSUE_LANGUAGES.map((l) => (
                      <Chip key={l.code} selected={issueLanguage === l.code} onClick={() => setIssueLanguage(l.code)}>
                        {issueLanguage === l.code && <Check className="size-3.5 text-brand-text" />}
                        {l.label}
                      </Chip>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {step === 3 && (
              <section className="space-y-6">
                {quizPhase === "intro" && (
                  <>
                    <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <h2 className="text-xl font-semibold">Skill check</h2>
                        <p className="mt-1 text-sm text-muted">
                          {MAIN_COUNT} questions about reading {quizLang ?? "code"} that adapt to you: two right in a row and they get harder.
                          Then {READINESS_COUNT} quick questions about open source. No timer, and &ldquo;I don&apos;t know&rdquo; is always fine.
                        </p>
                      </div>
                      <button type="button" onClick={() => setQuizPhase("skipped")} className="shrink-0 self-start whitespace-nowrap text-sm text-muted underline-offset-4 hover:text-ink hover:underline">
                        Skip for now
                      </button>
                    </header>

                    {mainLang && !QUIZ_BANK[mainLang] && (
                      <div className="rounded-lg border border-border bg-bg/50 p-3.5 text-sm">
                        <p className="text-muted">
                          We don&apos;t have a skill check for <span className="text-ink">{mainLang}</span> yet. Pick a language you know:
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {QUIZ_LANGUAGES.map((l) => (
                            <Chip key={l} selected={quizLang === l} dot={LANGUAGE_COLORS[l]} onClick={() => setPickedQuizLang(l)}>
                              {l}
                            </Chip>
                          ))}
                        </div>
                      </div>
                    )}

                    <ul className="grid gap-2 text-sm sm:grid-cols-3">
                      {["Read real-looking code", "Find bugs, pick fixes", "Explanation after each answer"].map((t) => (
                        <li key={t} className="flex items-center gap-2 rounded-lg border border-border bg-bg/40 px-3 py-2.5">
                          <Check className="size-4 shrink-0 text-ok-text" /> {t}
                        </li>
                      ))}
                    </ul>

                    {quizLang && (
                      <button type="button" onClick={() => startCheck(quizLang)} className={buttonClass("primary", "md")}>
                        <Play className="size-4" /> Start the {quizLang} check
                      </button>
                    )}
                  </>
                )}

                {quizPhase === "running" && runLang && QUIZ_BANK[runLang] && (
                  <SkillCheck
                    key={runId}
                    bank={QUIZ_BANK[runLang]}
                    count={isMainRun ? MAIN_COUNT : EXTRA_COUNT}
                    withReadiness={isMainRun}
                    onDone={(check, ready) => {
                      setChecks((c) => ({ ...c, [runLang]: check }));
                      if (ready) setReadiness(ready);
                      setQuizPhase("result");
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                  />
                )}

                {quizPhase === "result" && runLang && checks[runLang] && (() => {
                  const lang = preview.find((l) => l.name === runLang)!;
                  const others = QUIZ_LANGUAGES.filter((l) => l !== runLang && !checks[l]);
                  return (
                    <div>
                      <header className="mb-5">
                        <h2 className="text-xl font-semibold">Your result</h2>
                        <p className="mt-1 text-sm text-muted">Saved to your Skill Profile when you press Save. You can retake it any time from your profile.</p>
                      </header>
                      <SkillResult
                        language={runLang}
                        level={lang.level}
                        reason={levelReason(lang)}
                        check={checks[runLang]}
                        readiness={isMainRun ? readiness : undefined}
                        onNavigate={(href) => finish(href)}
                      />
                      {others.length > 0 && (
                        <div className="mt-6 rounded-lg border border-border bg-bg/40 p-3.5">
                          <p className="text-sm font-medium">Check another language <span className="font-normal text-muted">(optional, {EXTRA_COUNT} questions)</span></p>
                          <div className="mt-2.5 flex flex-wrap gap-2">
                            {others.map((l) => (
                              <Chip key={l} selected={false} dot={LANGUAGE_COLORS[l]} onClick={() => startCheck(l)}>
                                {l}
                              </Chip>
                            ))}
                          </div>
                        </div>
                      )}
                      <button type="button" onClick={() => quizLang && startCheck(quizLang)} className="mt-3 text-sm text-muted underline-offset-4 hover:text-ink hover:underline">
                        Retake the {quizLang} check
                      </button>
                    </div>
                  );
                })()}

                {quizPhase === "skipped" && (
                  <div>
                    <header>
                      <h2 className="text-xl font-semibold">Your Skill Profile is ready</h2>
                      <p className="mt-1 text-sm text-muted">Skill check skipped. You can take it any time from your profile.</p>
                    </header>
                    <ul className="mt-6 divide-y divide-border rounded-xl border border-border bg-bg/40">
                      {preview.map((l) => (
                        <li key={l.name} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
                          <div className="flex items-center gap-2.5">
                            <LanguageDot name={l.name} />
                            <span className="font-medium">{l.name}</span>
                            <span className="text-xs text-muted">{levelReason(l).split(": ")[1]}</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <LevelBars level={l.level} size="sm" />
                            <span className="w-12 text-right font-mono text-xs text-brand-text">Lv {l.level}</span>
                          </div>
                        </li>
                      ))}
                    </ul>
                    <button type="button" onClick={() => setQuizPhase("intro")} className="mt-3 text-sm text-muted underline-offset-4 hover:text-ink hover:underline">
                      Take the skill check
                    </button>
                  </div>
                )}
              </section>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Footer buttons */}
      <div className="mt-6 flex items-center justify-between">
        <button
          type="button"
          onClick={() => go(step - 1)}
          className={buttonClass("ghost", "md", step === 0 || quizPhase === "running" || (retake && step === 3) ? "invisible" : "")}
        >
          <ArrowLeft className="size-4" /> Back
        </button>
        {step < 3 ? (
          <button type="button" onClick={next} disabled={!canContinue && step !== 0} className={buttonClass("primary", "md")}>
            Continue <ArrowRight className="size-4" />
          </button>
        ) : quizPhase === "result" || quizPhase === "skipped" ? (
          <button type="button" onClick={() => finish()} className={buttonClass("primary", "md")}>
            {retake ? "Save result" : "Save and find issues"} <ArrowRight className="size-4" />
          </button>
        ) : null}
      </div>
    </div>
  );
}

export function OnboardingSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="mb-8 grid grid-cols-4 gap-2">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="skeleton block h-1" />
        ))}
      </div>
      <div className="space-y-5 rounded-2xl border border-border bg-surface p-5 sm:p-8">
        <span className="skeleton block h-6 w-40" />
        <span className="skeleton block h-4 w-72" />
        <span className="skeleton block h-11 w-full" />
        <span className="skeleton block h-11 w-full" />
        <span className="skeleton block h-11 w-full" />
      </div>
    </div>
  );
}
