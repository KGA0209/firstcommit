// "Open source readiness": language-independent questions about Git, the GitHub flow,
// reading an issue and reading a README / CONTRIBUTING file.
// options[0] is always the correct answer (the app shuffles them).
// `terms` are glossary ids: if a question is missed, the result links to those words on the Learn page.

import type { QuizBank } from "../quiz";

export const READINESS: QuizBank = {
  language: "Open source",
  codeLang: "text",
  topics: {
    git: "Git basics",
    github: "GitHub flow",
    issues: "Reading issues",
    docs: "README & CONTRIBUTING",
  },
  questions: [
    // ---- Git ----
    {
      id: "os-git-1", level: 1, topic: "git", type: "concept",
      question: "You want to work on a fix without touching main. Which command creates a new branch and switches to it?",
      options: ["git checkout -b fix-typo", "git commit -b fix-typo", "git push fix-typo", "git clone fix-typo"],
      explanation: "checkout -b (or git switch -c) creates the branch and moves you onto it.",
      terms: ["branch"],
    },
    {
      id: "os-git-2", level: 1, topic: "git", type: "concept",
      question: `What does git commit -m "Fix typo in README" do?`,
      options: [
        "Saves your staged changes as a snapshot in your local history",
        "Uploads your changes to GitHub",
        "Opens a pull request",
        "Downloads the latest code",
      ],
      explanation: "A commit is saved only on your computer. git push is what sends it to GitHub.",
      terms: ["commit", "push", "staging"],
    },
    {
      id: "os-git-3", level: 2, topic: "git", type: "concept",
      question: `git push is rejected: "the remote contains work that you do not have locally". What should you do first?`,
      options: [
        "Pull the latest changes, fix any conflicts, then push again",
        "Delete the repository and clone it again",
        "Force-push to the main project's main branch",
        "Open a new issue about it",
      ],
      explanation: "Someone pushed before you. Pull first to bring your copy up to date, then push.",
      terms: ["pull-fetch", "merge-conflict", "push"],
    },
    {
      id: "os-git-4", level: 2, topic: "git", type: "read",
      question: "You open a file and see this. What is it?",
      code: `<<<<<<< HEAD\nInstall with npm\n=======\nInstall with pnpm\n>>>>>>> fix-docs`,
      options: [
        "A merge conflict: two branches changed the same line, and you choose what to keep",
        "A broken file that you should delete",
        "A comment left by the maintainer",
        "A Git error that means you must reinstall Git",
      ],
      explanation: "Edit the file to keep the right text, remove the markers, then commit.",
      terms: ["merge-conflict", "head"],
    },
    // ---- GitHub flow ----
    {
      id: "os-gh-1", level: 1, topic: "github", type: "concept",
      question: "You don't have write access to a project. How do you propose a change?",
      options: [
        "Fork it, push a branch to your fork, and open a pull request",
        "Email the changed files to the maintainer",
        "Push straight to their main branch",
        "Open an issue and paste the whole file",
      ],
      explanation: "A fork is your own copy. A pull request asks the maintainers to bring your branch in.",
      terms: ["fork", "pull-request"],
    },
    {
      id: "os-gh-2", level: 1, topic: "github", type: "concept",
      question: `Your pull request description says "Closes #12". What happens when the PR is merged?`,
      options: ["Issue #12 is closed automatically", "The PR is closed without merging", "12 comments are deleted", "Nothing, it's just text"],
      explanation: "Closing keywords like Closes, Fixes and Resolves link the PR to the issue and close it on merge.",
      terms: ["closing-keywords", "pull-request"],
    },
    {
      id: "os-gh-3", level: 2, topic: "github", type: "concept",
      question: "A reviewer asks for changes on your pull request. What's the right next step?",
      options: [
        "Push new commits to the same branch; the pull request updates by itself",
        "Close the pull request and open a new one each time",
        "Argue in the comments until they approve",
        "Wait for the maintainer to make the changes",
      ],
      explanation: "A PR follows its branch. Make the changes, push, and reply to the comments.",
      terms: ["review", "requested-changes"],
    },
    {
      id: "os-gh-4", level: 2, topic: "github", type: "concept",
      question: "The CI check on your pull request is red. What should you do?",
      options: [
        "Open the check's log, find what failed, fix it and push again",
        "Ask the maintainer to merge it anyway",
        "Delete the CI config file in your PR",
        "Ignore it; CI is optional",
      ],
      explanation: "CI runs the project's tests and linters. A red check usually means your change broke something.",
      terms: ["ci", "tests"],
    },
    // ---- Reading issues ----
    {
      id: "os-is-1", level: 1, topic: "issues", type: "concept",
      question: "An issue is labelled good first issue, but it's assigned to someone and has a linked pull request from last week. What should you do?",
      options: [
        "Pick another issue; someone is already working on this one",
        "Start working on it anyway",
        `Comment "I'm doing this" and open your own PR`,
        "Ask to be assigned without reading it",
      ],
      explanation: "An assignee and a linked PR mean it's taken. FirstCommit hides these for you.",
      terms: ["good-first-issue", "assignee"],
    },
    {
      id: "os-is-2", level: 1, topic: "issues", type: "concept",
      question: "Which is the best first comment on an issue you'd like to work on?",
      options: [
        "Hi! I'd like to work on this. My plan is to change the date format in utils.py. Does that sound right?",
        "Assign me.",
        "When will this be fixed?",
        "+1",
      ],
      explanation: "Polite, specific and with a plan: maintainers can answer it quickly.",
      terms: ["issue", "maintainer"],
    },
    {
      id: "os-is-3", level: 2, topic: "issues", type: "read",
      question: "What's the most useful first step for this issue?",
      code: `Bug: Search crashes with an empty query\nSteps: 1. Open /search  2. Press Enter with no text\nExpected: "Type something to search"\nActual: TypeError: query.trim is not a function`,
      options: [
        "Reproduce it locally by following the steps",
        "Rewrite the whole search page",
        "Close the issue as a duplicate",
        "Upgrade every dependency",
      ],
      explanation: "If you can make the bug happen yourself, you can find the cause and prove your fix works.",
      terms: ["issue"],
    },
    // ---- README & CONTRIBUTING ----
    {
      id: "os-doc-1", level: 1, topic: "docs", type: "read",
      question: "Which commit message follows these CONTRIBUTING rules?",
      code: "## Contributing\n- Run `npm run lint` and `npm test` before opening a PR\n- Use Conventional Commits, e.g. `fix: correct footer link`\n- One change per pull request",
      options: ["fix: handle empty search query", "Fixed stuff", "FIX!!! search", "update"],
      explanation: "Conventional Commits start with a type like fix: or feat: and a short description.",
      terms: ["contributing", "commit-message"],
    },
    {
      id: "os-doc-2", level: 1, topic: "docs", type: "read",
      question: "Step 2 of this README copies .env.example to .env. Why?",
      code: "## Getting started\n1. pnpm install\n2. cp .env.example .env\n3. pnpm dev",
      options: [
        "To create your own local settings file from the example, without committing secrets",
        "To delete the example file",
        "To publish the app",
        "To install the packages",
      ],
      explanation: "The example shows which settings exist. Your .env holds your own values and is usually in .gitignore.",
      terms: ["readme", "gitignore"],
    },
    {
      id: "os-doc-3", level: 2, topic: "docs", type: "concept",
      question: `CONTRIBUTING says: "Please open an issue to discuss big changes before opening a PR." You want to rewrite the whole config system. What should you do?`,
      options: [
        "Open an issue first and describe your plan",
        "Open the PR anyway; code speaks louder than words",
        "Do it in your fork and never tell them",
        "Email every maintainer directly",
      ],
      explanation: "Agreeing on the plan first saves you from a big PR that can't be merged.",
      terms: ["contributing", "issue"],
    },
  ],
};
