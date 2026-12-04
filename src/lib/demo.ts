import type { SkillProfile } from "./types";

// Ready-made profile for the "Try the demo" button (used in the live finale).
export function makeDemoProfile(): SkillProfile {
  const now = new Date().toISOString();
  return {
    name: "Demo Student",
    year: "1st year",
    subjects: ["DSA", "Web basics", "Git basics", "Python basics"],
    domains: ["Web", "AI/ML"],
    languages: [
      { name: "Python", level: 2, fromGithub: false, quizScore: 3 },
      { name: "JavaScript", level: 2, fromGithub: false, repoCount: 2 },
    ],
    isDemo: true,
    createdAt: now,
    updatedAt: now,
  };
}
