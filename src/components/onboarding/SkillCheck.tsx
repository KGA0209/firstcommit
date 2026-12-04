"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { buttonClass } from "@/components/ui";
import type { QuizQuestion } from "@/lib/quiz";

// One question at a time, with a progress bar.
export function SkillCheck({
  language,
  questions,
  answers,
  index,
  onAnswer,
  onIndex,
  onFinish,
}: {
  language: string;
  questions: QuizQuestion[];
  answers: (number | null)[];
  index: number;
  onAnswer: (choice: number) => void;
  onIndex: (i: number) => void;
  onFinish: () => void;
}) {
  const q = questions[index];
  const chosen = answers[index];
  const isLast = index === questions.length - 1;

  return (
    <div>
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium">
          {language} · Question {index + 1} of {questions.length}
        </span>
        <span className="font-mono text-xs text-muted">{answers.filter((a) => a !== null).length}/5 answered</span>
      </div>
      <div className="mt-2 flex gap-1">
        {questions.map((_, i) => (
          <span
            key={i}
            className={`h-1 flex-1 rounded-full transition-colors ${
              i < index || answers[i] !== null ? "bg-primary" : i === index ? "bg-primary/40" : "bg-border"
            }`}
          />
        ))}
      </div>

      <fieldset className="mt-6">
        <legend className="text-lg font-semibold">{q.question}</legend>
        <pre className="mt-3 overflow-x-auto rounded-lg border border-border bg-bg p-4 font-mono text-[13px] leading-relaxed text-fg">
          <code>{q.code}</code>
        </pre>

        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {q.options.map((opt, i) => {
            const selected = chosen === i;
            return (
              <label
                key={opt}
                className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3.5 py-3 text-sm transition-all focus-within:ring-2 focus-within:ring-accent ${
                  selected
                    ? "border-primary/70 bg-primary/10"
                    : "border-border bg-surface hover:border-border-strong"
                }`}
              >
                <input
                  type="radio"
                  name={`q-${index}`}
                  className="sr-only"
                  checked={selected}
                  onChange={() => onAnswer(i)}
                />
                <span
                  className={`grid size-6 shrink-0 place-items-center rounded-md border font-mono text-xs ${
                    selected ? "border-primary bg-primary text-primary-fg" : "border-border-strong text-muted"
                  }`}
                >
                  {String.fromCharCode(65 + i)}
                </span>
                <span className="font-mono">{opt}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-6 flex items-center justify-between">
        <button
          type="button"
          onClick={() => onIndex(index - 1)}
          disabled={index === 0}
          className={buttonClass("ghost", "md")}
        >
          <ArrowLeft className="size-4" /> Previous
        </button>
        {isLast ? (
          <button type="button" onClick={onFinish} disabled={chosen === null} className={buttonClass("primary", "md")}>
            See my result <ArrowRight className="size-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onIndex(index + 1)}
            disabled={chosen === null}
            className={buttonClass("primary", "md")}
          >
            Next <ArrowRight className="size-4" />
          </button>
        )}
      </div>
    </div>
  );
}
