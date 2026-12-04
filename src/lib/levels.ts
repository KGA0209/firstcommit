// Level calculation per language (1-5). Kept simple so anyone can explain it:
//   Start at 1.
//   +1 if the student has 1+ public repos in that language, +1 more if 4+ repos.
//   Skill check (main language only): 0-1 correct +0, 2-3 correct +1, 4-5 correct +2.
//   2nd year or above: +0.5, then round down.
//   Each merged PR in that language (marked in My Journey): +1.
//   Cap at 5.

import type { Difficulty, LanguageSkill, Level, Year } from "./types";

export function calcLevel(opts: {
  repoCount: number;
  quizScore?: number;
  year: Year;
  mergedCount?: number;
}): Level {
  let level = 1;
  if (opts.repoCount >= 1) level += 1;
  if (opts.repoCount >= 4) level += 1;
  if (opts.quizScore !== undefined) {
    if (opts.quizScore >= 4) level += 2;
    else if (opts.quizScore >= 2) level += 1;
  }
  if (opts.year !== "1st year") level += 0.5;
  level = Math.floor(level);
  level += opts.mergedCount ?? 0;
  return Math.min(5, Math.max(1, level)) as Level;
}

// Human-readable reason, e.g. "Level 3: 5 repos in Python, 4/5 on skill check"
export function levelReason(lang: LanguageSkill): string {
  const parts: string[] = [];
  if (lang.repoCount && lang.repoCount > 0) {
    parts.push(`${lang.repoCount} repo${lang.repoCount === 1 ? "" : "s"} in ${lang.name}`);
  }
  if (lang.quizScore !== undefined) parts.push(`${lang.quizScore}/5 on skill check`);
  if (lang.mergedCount) parts.push(`${lang.mergedCount} merged PR${lang.mergedCount === 1 ? "" : "s"}`);
  if (parts.length === 0) parts.push("starting level");
  return `Level ${lang.level}: ${parts.join(", ")}`;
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
