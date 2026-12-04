// Simple rule-based difficulty guess.
// Used when AI is not available (and for all issues in Phase 1).
// Result is marked `estimated: true` so the UI can say so.

import type { DifficultyInfo, Difficulty } from "./types";

const EASY_LABELS = ["documentation", "docs", "typo", "readme", "first-timers-only", "good first issue", "good-first-issue", "beginner", "easy"];
const HARD_WORDS = ["refactor", "performance", "architecture", "migration", "concurrency", "security", "benchmark"];

export function estimateDifficulty(issue: {
  title: string;
  body: string;
  labels: { name: string }[];
  comments: number;
}): DifficultyInfo {
  const labels = issue.labels.map((l) => l.name.toLowerCase());
  const text = `${issue.title} ${issue.body}`.toLowerCase();
  const isDocs = labels.some((l) => ["documentation", "docs", "typo", "readme"].some((w) => l.includes(w))) || /\b(typo|docs?|documentation|readme)\b/.test(issue.title.toLowerCase());

  if (isDocs) {
    return { level: "Easy", reason: "Looks like a docs or text change, a great first step.", estimated: true };
  }

  // Score: 0 = easy, 1 = medium, 2+ = hard
  let score = 0;
  const len = issue.body.length;
  if (len > 700) score += 1;
  if (len > 1400) score += 1;
  if (issue.comments > 8) score += 1;
  if (HARD_WORDS.some((w) => text.includes(w))) score += 1;
  if (labels.some((l) => EASY_LABELS.includes(l))) score -= 1;

  let level: Difficulty = "Medium";
  let reason = "Moderate scope; you may need to read a few files first.";
  if (score <= 0) {
    level = "Easy";
    reason = "Short, focused issue marked for beginners.";
  } else if (score >= 2) {
    level = "Hard";
    reason = "Long description or lots of discussion; likely bigger in scope.";
  }
  return { level, reason, estimated: true };
}
