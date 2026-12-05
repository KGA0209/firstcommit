"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, CircleHelp, X } from "lucide-react";
import { buttonClass } from "@/components/ui";
import { CodeBlock } from "./CodeBlock";
import {
  pickQuestion,
  pickReadiness,
  READINESS,
  scoreCheck,
  scoreReadiness,
  shuffledOptions,
  TYPE_LABELS,
  type QuizAnswer,
  type QuizBank,
  type QuizQuestion,
  type ReadinessResult,
  type SkillCheckResult,
} from "@/lib/quiz";

type Shown = { q: QuizQuestion; options: string[]; answer: number };
const DONT_KNOW = -1;

function show(q: QuizQuestion): Shown {
  return { q, ...shuffledOptions(q) };
}

/**
 * One skill check run: `count` adaptive questions for one language,
 * then (optionally) the open-source readiness questions.
 * Each answer is checked straight away, with a short explanation, then "Next".
 */
export function SkillCheck({
  bank,
  count,
  withReadiness,
  onDone,
}: {
  bank: QuizBank;
  count: number;
  withReadiness: boolean;
  onDone: (check: SkillCheckResult, readiness?: ReadinessResult) => void;
}) {
  // Picked once when the check starts (random order each time)
  const [readinessQs] = useState(() => (withReadiness ? pickReadiness() : []));
  const [startedAt] = useState(() => Date.now());
  const [phase, setPhase] = useState<"main" | "readiness">("main");
  const [answers, setAnswers] = useState<QuizAnswer[]>([]);
  const [readinessAnswers, setReadinessAnswers] = useState<QuizAnswer[]>([]);
  const [shown, setShown] = useState<Shown>(() => show(pickQuestion(bank.questions, [])!));
  const [chosen, setChosen] = useState<number | null>(null); // DONT_KNOW = "I don't know"
  const nextRef = useRef<HTMLButtonElement>(null);

  const total = count + readinessQs.length;
  const answeredHere = phase === "main" ? answers.length : count + readinessAnswers.length;
  const number = answeredHere - (chosen === null ? 0 : 1) + 1; // the question on screen, 1-based
  const revealed = chosen !== null;
  const correct = chosen === shown.answer;
  const { q } = shown;
  const isLast = number === total;

  // After answering, move focus to "Next" so keyboard users can just press Enter
  useEffect(() => {
    if (revealed) nextRef.current?.focus();
  }, [revealed]);

  function choose(i: number) {
    if (revealed) return;
    setChosen(i);
    const answer: QuizAnswer = { id: q.id, level: q.level, topic: q.topic, correct: i === shown.answer };
    if (phase === "main") setAnswers([...answers, answer]);
    else setReadinessAnswers([...readinessAnswers, answer]);
  }

  function finish(main: QuizAnswer[], ready: QuizAnswer[]) {
    const seconds = (Date.now() - startedAt) / 1000;
    onDone(scoreCheck(bank, main, seconds), readinessQs.length ? scoreReadiness(readinessQs, ready) : undefined);
  }

  function next() {
    setChosen(null);
    if (phase === "main") {
      const nextQ = answers.length < count ? pickQuestion(bank.questions, answers) : undefined;
      if (nextQ) return setShown(show(nextQ));
      if (readinessQs.length) {
        setPhase("readiness");
        return setShown(show(readinessQs[0]));
      }
      return finish(answers, []);
    }
    const nextQ = readinessQs[readinessAnswers.length];
    if (nextQ) return setShown(show(nextQ));
    finish(answers, readinessAnswers);
  }

  const codeLang = phase === "main" ? bank.codeLang : READINESS.codeLang;
  const monoOptions = q.type === "output";

  return (
    <div>
      {/* Progress */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className="font-medium" aria-live="polite">
          {phase === "main" ? `Question ${number} of ${count}` : `Question ${number - count} of ${readinessQs.length}`}
        </span>
        <span className="fc-label">{phase === "main" ? bank.language : "Open source readiness"}</span>
      </div>
      <div className="mt-2 flex gap-1" aria-hidden="true">
        {Array.from({ length: total }, (_, i) => (
          <span
            key={i}
            className={`h-1.5 flex-1 rounded-full transition-colors ${
              i < number - 1 || (i === number - 1 && revealed) ? "bg-brand" : i === number - 1 ? "bg-brand-soft" : "bg-border"
            } ${i === count && readinessQs.length ? "ml-1.5" : ""}`}
          />
        ))}
      </div>

      <div className="mt-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex h-[22px] items-center rounded-full bg-surface-2 px-2.5 text-xs font-semibold text-ink">{TYPE_LABELS[q.type]}</span>
          {phase === "main" && (
            <span className="inline-flex h-[22px] items-center rounded-full bg-ai-soft px-2.5 font-mono text-[11px] font-semibold text-ai-text" title="Questions get harder after 2 right answers in a row">
              Level {q.level} question
            </span>
          )}
          <span className="text-xs text-muted">{phase === "main" ? bank.topics[q.topic] : READINESS.topics[q.topic]}</span>
        </div>
        <h3 id={`q-${q.id}`} className="mt-3 text-lg font-semibold leading-snug">{q.question}</h3>
        {q.code && (
          <div className="mt-3">
            <CodeBlock code={q.code} lang={codeLang} label="Code for this question" />
          </div>
        )}

        <div role="group" aria-labelledby={`q-${q.id}`} className="mt-4 grid gap-2 sm:grid-cols-2">
          {shown.options.map((opt, i) => {
            const isAnswer = revealed && i === shown.answer;
            const isWrongPick = revealed && i === chosen && !correct;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => choose(i)}
                disabled={revealed}
                aria-label={revealed ? `${opt}${isAnswer ? " (correct answer)" : isWrongPick ? " (your answer, wrong)" : ""}` : undefined}
                className={`flex items-start gap-3 rounded-lg border px-3.5 py-3 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-default ${
                  isAnswer
                    ? "border-ok bg-ok-soft text-ink"
                    : isWrongPick
                      ? "border-hard bg-hard-soft text-ink"
                      : revealed
                        ? "border-border bg-surface text-muted"
                        : "border-border bg-surface text-ink hover:border-ink"
                }`}
              >
                <span
                  className={`grid size-6 shrink-0 place-items-center rounded-md border font-mono text-xs ${
                    isAnswer ? "border-ok bg-surface text-ok-text" : isWrongPick ? "border-hard bg-surface text-hard" : "border-border text-muted"
                  }`}
                  aria-hidden="true"
                >
                  {isAnswer ? <Check className="size-3.5" /> : isWrongPick ? <X className="size-3.5" /> : String.fromCharCode(65 + i)}
                </span>
                <span className={`min-w-0 whitespace-pre-wrap break-words pt-0.5 ${monoOptions ? "font-mono text-[13px]" : ""}`}>{opt}</span>
              </button>
            );
          })}
        </div>

        {!revealed && (
          <button
            type="button"
            onClick={() => choose(DONT_KNOW)}
            className="mt-3 inline-flex items-center gap-1.5 text-sm text-muted underline-offset-4 hover:text-ink hover:underline"
          >
            <CircleHelp className="size-4" /> I don&apos;t know
          </button>
        )}
      </div>

      {/* Feedback after answering */}
      <div aria-live="polite">
        {revealed && (
          <div className={`mt-5 rounded-lg px-4 py-3 text-sm ${correct ? "bg-ok-soft" : "bg-hard-soft"}`}>
            <p className={`font-semibold ${correct ? "text-ok-text" : "text-hard"}`}>
              {correct ? "Correct!" : chosen === DONT_KNOW ? "No problem, here's the answer" : "Not quite"}
            </p>
            {!correct && (
              <p className="mt-1 text-ink">
                The answer is <span className={monoOptions ? "whitespace-pre-wrap font-mono text-[13px]" : "font-medium"}>{q.options[0]}</span>
              </p>
            )}
            <p className="mt-1 text-ink">{q.explanation}</p>
          </div>
        )}
      </div>

      <div className="mt-6 flex min-h-11 items-center justify-end">
        {revealed && (
          <button ref={nextRef} type="button" onClick={next} className={buttonClass("primary", "md")}>
            {isLast ? "See my result" : phase === "main" && answers.length === count ? "Next: open source questions" : "Next"}
            <ArrowRight className="size-4" />
          </button>
        )}
      </div>
    </div>
  );
}
