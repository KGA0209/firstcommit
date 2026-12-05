// Level calculation per language (1-5). Kept simple so anyone can explain it:
//   Start at 1.
//   GitHub: +1 if the student has 1+ public repos in that language, +1 more if 4+ repos.
//   Skill check (adaptive, see quiz.ts), using the hardest level answered right + accuracy:
//     solved level-3 questions and 75%+ right  → +3
//     solved level-2 questions and 50%+ right  → +2
//     at least 2 right                         → +1
//   (Old profiles from before the adaptive check have `quizScore` 0-5: 4-5 → +2, 2-3 → +1.)
//   2nd year or above: +0.5, then round down.
//   Each merged PR in that language (marked in My Journey): +1.
//   Cap at 5.

import type { SkillCheckResult } from "./quiz";
import type { Difficulty, LanguageSkill, Level, Year } from "./types";

/** Points from the adaptive skill check (0-3). */
export function skillCheckPoints(check: SkillCheckResult): number {
  const accuracy = check.total ? check.correct / check.total : 0;
  if (check.maxLevel === 3 && accuracy >= 0.75) return 3;
  if (check.maxLevel >= 2 && accuracy >= 0.5) return 2;
  if (check.correct >= 2) return 1;
  return 0;
}

/** Points from the old 5-question check (kept so old saved profiles keep their level). */
function oldQuizPoints(quizScore: number): number {
  return quizScore >= 4 ? 2 : quizScore >= 2 ? 1 : 0;
}

export function calcLevel(opts: {
  repoCount: number;
  skillCheck?: SkillCheckResult;
  quizScore?: number;
  year: Year;
  mergedCount?: number;
}): Level {
  let level = 1;
  if (opts.repoCount >= 1) level += 1;
  if (opts.repoCount >= 4) level += 1;
  if (opts.skillCheck) level += skillCheckPoints(opts.skillCheck);
  else if (opts.quizScore !== undefined) level += oldQuizPoints(opts.quizScore);
  if (opts.year !== "1st year") level += 0.5;
  level = Math.floor(level);
  level += opts.mergedCount ?? 0;
  return Math.min(5, Math.max(1, level)) as Level;
}

function joinWords(list: string[]) {
  return list.length <= 1 ? list.join("") : `${list.slice(0, -1).join(", ")} and ${list[list.length - 1]}`;
}

// Human-readable reason, e.g.
// "Level 3: solved level-2 questions on Functions & scope and Classes & OOP, 6 of 8 correct, 5 Python repos on GitHub"
export function levelReason(lang: LanguageSkill): string {
  const parts: string[] = [];
  const check = lang.skillCheck;
  if (check) {
    if (check.maxLevel > 0) {
      const on = check.bestTopics?.length ? ` on ${joinWords(check.bestTopics)}` : "";
      parts.push(`solved level-${check.maxLevel} questions${on}`);
    }
    parts.push(`${check.correct} of ${check.total} correct`);
  } else if (lang.quizScore !== undefined) {
    parts.push(`${lang.quizScore}/5 on the old skill check`);
  }
  if (lang.repoCount && lang.repoCount > 0) {
    parts.push(`${lang.repoCount} ${lang.name} repo${lang.repoCount === 1 ? "" : "s"} on GitHub`);
  }
  if (lang.mergedCount) parts.push(`${lang.mergedCount} merged PR${lang.mergedCount === 1 ? "" : "s"}`);
  if (parts.length === 0) parts.push("starting level");
  return `Level ${lang.level}: ${parts.join(", ")}`;
}

/** Weak topics (labels) from a saved skill check, passed to the AI prompts. Max 4. */
export function weakTopics(check?: SkillCheckResult): string[] {
  return (check?.topics ?? []).filter((t) => t.status === "practice").map((t) => t.label).slice(0, 4);
}

export const LEVEL_NAMES: Record<Level, string> = {
  1: "Beginner",
  2: "Learner",
  3: "Builder",
  4: "Confident",
  5: "Advanced",
};

// Does an issue of this difficulty fit a student at this level?
export function fitsLevel(difficulty: Difficulty, level: number): boolean {
  if (difficulty === "Easy") return level >= 1;
  if (difficulty === "Medium") return level >= 3;
  return level >= 5;
}
