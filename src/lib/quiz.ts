// The skill check. Static question banks (no AI, so it always works) + the adaptive logic.
//
// Question banks live in src/lib/quizBank/<language>.ts. Every question has:
//   level  1 basics · 2 intermediate · 3 advanced
//   topic  e.g. "functions" (labels per language below)
//   type   output · bug · fix · concept · read
//   options[0] is ALWAYS the correct answer in the bank. The app shuffles the options on screen.
//
// How a check runs (see SkillCheck.tsx):
//   Start at level 1. Two right answers in a row → one level up (max 3).
//   A wrong answer → stay; two wrong answers in a row → one level down.
//   Never the same question twice; we also try to cover different topics.

import { PYTHON } from "./quizBank/python";
import { JAVASCRIPT } from "./quizBank/javascript";
import { TYPESCRIPT } from "./quizBank/typescript";
import { JAVA } from "./quizBank/java";
import { CPP } from "./quizBank/cpp";
import { GO } from "./quizBank/go";
import { READINESS } from "./quizBank/readiness";

export type QuizLevel = 1 | 2 | 3;
export type QuizType = "output" | "bug" | "fix" | "concept" | "read";

export interface QuizQuestion {
  id: string;
  level: QuizLevel;
  topic: string; // a key of the bank's `topics`
  type: QuizType;
  question: string;
  code?: string;
  options: string[]; // options[0] is the correct answer
  explanation: string; // 1-2 simple sentences
  terms?: string[]; // glossary ids to learn if this is missed (readiness questions)
}

export interface QuizBank {
  language: string;
  codeLang: "python" | "javascript" | "typescript" | "java" | "cpp" | "go" | "text";
  topics: Record<string, string>; // id → label, e.g. functions → "Functions & scope"
  questions: QuizQuestion[];
}

export const QUIZ_BANK: Record<string, QuizBank> = {
  Python: PYTHON,
  JavaScript: JAVASCRIPT,
  TypeScript: TYPESCRIPT,
  Java: JAVA,
  "C++": CPP,
  Go: GO,
};
export const QUIZ_LANGUAGES = Object.keys(QUIZ_BANK);
export { READINESS };

export const MAIN_COUNT = 8; // adaptive questions for the main language
export const EXTRA_COUNT = 5; // "Check another language"
export const READINESS_COUNT = 3; // open-source readiness questions

export const TYPE_LABELS: Record<QuizType, string> = {
  output: "What does it print?",
  bug: "Find the bug",
  fix: "Pick the fix",
  concept: "Concept",
  read: "Read the code",
};

// ---- Answers and results --------------------------------------------------------

export interface QuizAnswer {
  id: string;
  level: QuizLevel;
  topic: string;
  correct: boolean; // "I don't know" counts as wrong
}

export type TopicStatus = "strong" | "okay" | "practice";

export interface TopicResult {
  topic: string;
  label: string;
  asked: number;
  correct: number;
  status: TopicStatus;
}

/** Saved on the language in the Skill Profile (localStorage). */
export interface SkillCheckResult {
  correct: number;
  total: number;
  maxLevel: 0 | QuizLevel; // highest question level answered correctly (0 = none)
  bestTopics: string[]; // topic labels answered right at maxLevel, used to explain the level
  topics: TopicResult[];
  seconds: number;
  takenAt: string;
}

export type ReadinessStatus = "ready" | "almost" | "new";

/** Saved on the Skill Profile. */
export interface ReadinessResult {
  correct: number;
  total: number;
  status: ReadinessStatus;
  missedTopics: string[]; // labels, e.g. "Git basics"
  terms: string[]; // glossary ids to learn next
  takenAt: string;
}

// ---- Adaptive picking -------------------------------------------------------------

export function shuffle<T>(list: T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** The level for the next question, from the answers so far. */
export function nextLevel(answers: QuizAnswer[]): QuizLevel {
  let level: QuizLevel = 1;
  let rightInRow = 0;
  let wrongInRow = 0;
  for (const a of answers) {
    if (a.correct) {
      rightInRow++;
      wrongInRow = 0;
      if (rightInRow === 2 && level < 3) {
        level = (level + 1) as QuizLevel;
        rightInRow = 0;
      }
    } else {
      wrongInRow++;
      rightInRow = 0;
      if (wrongInRow === 2 && level > 1) {
        level = (level - 1) as QuizLevel;
        wrongInRow = 0;
      }
    }
  }
  return level;
}

/** Pick the next question: right level, not asked yet, a topic we haven't covered if possible. */
export function pickQuestion(pool: QuizQuestion[], answers: QuizAnswer[], level = nextLevel(answers)): QuizQuestion | undefined {
  const asked = new Set(answers.map((a) => a.id));
  const usedTopics = new Set(answers.map((a) => a.topic));
  const fresh = pool.filter((q) => !asked.has(q.id));
  // Nearest level first (the wanted one, then one away, then two away)
  for (const distance of [0, 1, 2]) {
    const atLevel = fresh.filter((q) => Math.abs(q.level - level) === distance);
    if (atLevel.length === 0) continue;
    const newTopic = atLevel.filter((q) => !usedTopics.has(q.topic));
    return shuffle(newTopic.length ? newTopic : atLevel)[0];
  }
  return undefined;
}

/** Options in a random order. Returns the shuffled options and where the correct one went. */
export function shuffledOptions(q: QuizQuestion) {
  const order = shuffle(q.options.map((_, i) => i));
  return { options: order.map((i) => q.options[i]), answer: order.indexOf(0) };
}

/** Readiness questions: one from each of 3 different topics, random. */
export function pickReadiness(count = READINESS_COUNT): QuizQuestion[] {
  const byTopic = shuffle(Object.keys(READINESS.topics));
  return byTopic.slice(0, count).map((t) => shuffle(READINESS.questions.filter((q) => q.topic === t))[0]).filter(Boolean);
}

// ---- Scoring --------------------------------------------------------------------------

export function topicResults(bank: QuizBank, answers: QuizAnswer[]): TopicResult[] {
  const topics = [...new Set(answers.map((a) => a.topic))];
  const solvedHarder = answers.some((a) => a.correct && a.level >= 2); // got past the basics somewhere
  return topics.map((topic) => {
    const mine = answers.filter((a) => a.topic === topic);
    const right = mine.filter((a) => a.correct);
    // Needs practice: nothing right in this topic.
    // Strong: at least half right, and either right on a level 2-3 question here,
    //         or all right here while solving harder questions elsewhere in the check.
    // Okay: the rest (e.g. only basics right).
    const halfRight = right.length * 2 >= mine.length;
    const strong = halfRight && (right.some((a) => a.level >= 2) || (right.length === mine.length && solvedHarder));
    const status: TopicStatus = right.length === 0 ? "practice" : strong ? "strong" : "okay";
    return { topic, label: bank.topics[topic] ?? topic, asked: mine.length, correct: right.length, status };
  });
}

export function scoreCheck(bank: QuizBank, answers: QuizAnswer[], seconds: number): SkillCheckResult {
  const correct = answers.filter((a) => a.correct);
  const maxLevel = correct.reduce<0 | QuizLevel>((m, a) => (a.level > m ? a.level : m), 0);
  const best = correct.filter((a) => a.level === maxLevel).map((a) => bank.topics[a.topic] ?? a.topic);
  return {
    correct: correct.length,
    total: answers.length,
    maxLevel,
    bestTopics: [...new Set(best)].slice(0, 2),
    topics: topicResults(bank, answers),
    seconds: Math.round(seconds),
    takenAt: new Date().toISOString(),
  };
}

export function scoreReadiness(questions: QuizQuestion[], answers: QuizAnswer[]): ReadinessResult {
  const correct = answers.filter((a) => a.correct).length;
  const missed = answers.filter((a) => !a.correct).map((a) => questions.find((q) => q.id === a.id));
  return {
    correct,
    total: answers.length,
    status: correct === answers.length ? "ready" : correct * 3 >= answers.length * 2 ? "almost" : "new",
    missedTopics: [...new Set(missed.map((q) => (q ? READINESS.topics[q.topic] : "")).filter(Boolean))],
    terms: [...new Set(missed.flatMap((q) => q?.terms ?? []))],
    takenAt: new Date().toISOString(),
  };
}

export const READINESS_LABELS: Record<ReadinessStatus, string> = { ready: "Ready", almost: "Almost", new: "New" };
