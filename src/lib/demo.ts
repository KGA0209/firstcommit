import type { SkillCheckResult } from "./quiz";
import type { SavedIssue, SkillProfile } from "./types";

// A realistic saved skill check for the demo student (1st year, Python):
// 2 right at level 1 → up to level 2 → 2 wrong → back to level 1 → 2 right → level 2 → 2 wrong.
// 4 of 8 right, hardest level solved = 1 → +1 → Level 2. Weak topics go to the AI prompts.
function demoPythonCheck(takenAt: string): SkillCheckResult {
  return {
    correct: 4,
    total: 8,
    maxLevel: 1,
    bestTopics: ["Syntax & types", "Strings"],
    topics: [
      { topic: "syntax", label: "Syntax & types", asked: 1, correct: 1, status: "okay" },
      { topic: "strings", label: "Strings", asked: 1, correct: 1, status: "okay" },
      { topic: "functions", label: "Functions & scope", asked: 1, correct: 0, status: "practice" },
      { topic: "oop", label: "Classes & OOP", asked: 1, correct: 0, status: "practice" },
      { topic: "collections", label: "Lists & dicts", asked: 1, correct: 1, status: "okay" },
      { topic: "errors", label: "Errors & exceptions", asked: 1, correct: 1, status: "okay" },
      { topic: "iterators", label: "Comprehensions & iterators", asked: 1, correct: 0, status: "practice" },
      { topic: "modules", label: "Files & modules", asked: 1, correct: 0, status: "practice" },
    ],
    seconds: 296,
    takenAt,
  };
}

// Ready-made profile for the "Try the demo" button (used in the live finale).
export function makeDemoProfile(): SkillProfile {
  const now = new Date().toISOString();
  return {
    name: "Demo Student",
    year: "1st year",
    subjects: ["DSA", "Web basics", "Git basics", "Python basics"],
    domains: ["Web", "AI/ML"],
    languages: [
      { name: "Python", level: 2, fromGithub: false, skillCheck: demoPythonCheck(now) },
      { name: "JavaScript", level: 2, fromGithub: false, repoCount: 2 },
    ],
    issueLanguage: "en",
    readiness: { correct: 2, total: 3, status: "almost", missedTopics: ["GitHub flow"], terms: ["review", "requested-changes"], takenAt: now },
    isDemo: true,
    createdAt: now,
    updatedAt: now,
  };
}

// Two example saved issues so the Journey board isn't empty in the demo.
// The second one is at "PR opened": set it to "Merged" to show the level-up.
export function makeDemoSavedIssues(): SavedIssue[] {
  const now = new Date().toISOString();
  const steps = (ids: string[]) => Object.fromEntries(ids.map((id) => [id, true]));
  return [
    {
      key: "hiero-ledger/hiero-sdk-js#4845",
      title: "[Good First Issue]: Fix the broken Solo guide links and outdated setup notes in README and CONTRIBUTING",
      url: "https://github.com/hiero-ledger/hiero-sdk-js/issues/4845",
      repo: "hiero-ledger/hiero-sdk-js",
      language: "JavaScript",
      difficulty: "Easy",
      status: "pr_opened",
      checklist: steps(["comment", "fork", "clone", "branch", "change", "commit", "push", "pr"]),
      savedAt: now,
      updatedAt: now,
    },
    {
      key: "jonescompneurolab/hnn-core#995",
      title: "DOCS: Fix inconsistencies in existing parameter docstrings",
      url: "https://github.com/jonescompneurolab/hnn-core/issues/995",
      repo: "jonescompneurolab/hnn-core",
      language: "Python",
      difficulty: "Easy",
      status: "working",
      checklist: steps(["comment", "fork", "clone"]),
      savedAt: now,
      updatedAt: now,
    },
  ];
}
