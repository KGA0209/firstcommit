import type { SavedIssue, SkillProfile } from "./types";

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
    issueLanguage: "en",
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
