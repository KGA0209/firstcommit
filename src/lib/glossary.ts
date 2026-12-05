// Open source words in simple English. Used by the /learn page and by the
// small tooltips (<Glossed> / <Term>) that appear on these words across the app.

export type GlossaryCategory = "git" | "github" | "quality" | "community" | "firstcommit";

/** Categories in the order the Learn page shows them. */
export const CATEGORIES: { id: GlossaryCategory; label: string }[] = [
  { id: "git", label: "Git basics" },
  { id: "github", label: "Working on GitHub" },
  { id: "quality", label: "Code quality" },
  { id: "community", label: "Community" },
  { id: "firstcommit", label: "FirstCommit words" },
];

export interface GlossaryTerm {
  id: string;
  term: string;
  category: GlossaryCategory;
  meaning: string; // one line
  example: string; // tiny example
  aliases: string[]; // words in normal text that should show this tooltip
  autoTooltip?: boolean; // false = too common to underline everywhere (still on the Learn page)
}

export const GLOSSARY: GlossaryTerm[] = [
  // ---- Git basics -----------------------------------------------------------
  {
    id: "clone",
    term: "Clone",
    category: "git",
    meaning: "Download a repo from GitHub to your laptop so you can work on it.",
    example: "git clone https://github.com/your-name/excalidraw.git",
    aliases: ["clone", "cloning"],
  },
  {
    id: "branch",
    term: "Branch",
    category: "git",
    meaning: "A separate line of work inside a repo, so your changes don't touch the main code until they're ready.",
    example: "git checkout -b fix-issue-42 creates a branch called fix-issue-42.",
    aliases: ["branch", "branches"],
  },
  {
    id: "staging",
    term: "Staging (git add)",
    category: "git",
    meaning: "Choosing which changed files go into your next commit.",
    example: "git add README.md stages only the README.",
    aliases: ["staging", "staged", "git add"],
  },
  {
    id: "commit",
    term: "Commit",
    category: "git",
    meaning: "A saved snapshot of your changes, with a short message saying what you did.",
    example: 'git commit -m "Fix typo in README"',
    aliases: ["commit", "commits", "committed"],
  },
  {
    id: "commit-message",
    term: "Commit message",
    category: "git",
    meaning: "The short sentence saved with a commit that says what changed and why.",
    example: '"Fix broken link in setup guide" is a good commit message. "stuff" is not.',
    aliases: ["commit message", "commit messages"],
  },
  {
    id: "push",
    term: "Push",
    category: "git",
    meaning: "Upload your commits from your laptop to your repo on GitHub.",
    example: "git push origin fix-issue-42",
    aliases: ["push", "pushed"],
  },
  {
    id: "remote",
    term: "Remote",
    category: "git",
    meaning: "A copy of the repo that lives on a server, like GitHub, that you push to and pull from.",
    example: "git remote -v lists the remotes your laptop knows about.",
    aliases: ["remote", "remotes"],
    autoTooltip: false,
  },
  {
    id: "origin-upstream",
    term: "Origin and upstream",
    category: "git",
    meaning: "Common names for remotes: origin is your fork, upstream is the original project.",
    example: "git remote add upstream https://github.com/excalidraw/excalidraw.git",
    aliases: ["origin", "upstream"],
  },
  {
    id: "pull-fetch",
    term: "Pull and fetch",
    category: "git",
    meaning: "Fetch downloads new commits from a remote; pull downloads them and mixes them into your branch.",
    example: "git pull upstream main keeps your copy up to date.",
    aliases: ["git pull", "git fetch", "fetch"],
  },
  {
    id: "rebase",
    term: "Rebase",
    category: "git",
    meaning: "Moving your commits so they sit on top of the latest main branch, as if you started from there.",
    example: "git rebase upstream/main",
    aliases: ["rebase", "rebasing"],
  },
  {
    id: "stash",
    term: "Stash",
    category: "git",
    meaning: "Putting unfinished changes aside for a moment without committing them.",
    example: "git stash, switch branch, then git stash pop to get them back.",
    aliases: ["stash", "git stash"],
  },
  {
    id: "head",
    term: "HEAD",
    category: "git",
    meaning: "Git's name for the commit you're on right now.",
    example: "git log shows (HEAD -> fix-issue-42) next to your latest commit.",
    aliases: ["HEAD"],
    autoTooltip: false,
  },
  {
    id: "diff",
    term: "Diff",
    category: "git",
    meaning: "The list of lines that were added or removed between two versions.",
    example: "git diff shows what you changed but haven't committed yet.",
    aliases: ["diff", "diffs"],
  },
  {
    id: "gitignore",
    term: ".gitignore",
    category: "git",
    meaning: "A file that lists what Git should never track, like secrets or build folders.",
    example: "Adding node_modules/ to .gitignore keeps it out of your commits.",
    aliases: ["gitignore"],
  },
  {
    id: "tag-release",
    term: "Tag and release",
    category: "git",
    meaning: "A tag marks one commit with a version name; a release is that version published on GitHub.",
    example: "v2.1.0 is a tag. The Releases page lists what changed in it.",
    aliases: ["tag", "release", "releases"],
    autoTooltip: false,
  },
  {
    id: "merge-conflict",
    term: "Merge conflict",
    category: "git",
    meaning: "When Git can't combine two changes to the same lines by itself, so you choose which to keep.",
    example: "Git marks the clash with <<<<<<< and >>>>>>> lines in the file.",
    aliases: ["merge conflict", "merge conflicts"],
  },

  // ---- Working on GitHub ----------------------------------------------------
  {
    id: "repository",
    term: "Repository (repo)",
    category: "github",
    meaning: "A project's folder on GitHub: all its code, files and history.",
    example: "github.com/python/cpython is the repository for the Python language.",
    aliases: ["repository", "repositories", "repo", "repos"],
  },
  {
    id: "fork",
    term: "Fork",
    category: "github",
    meaning: "Your own copy of someone else's repo, on your GitHub account, that you're allowed to change.",
    example: "You fork excalidraw/excalidraw and get your-name/excalidraw.",
    aliases: ["fork", "forked", "forking"],
  },
  {
    id: "issue",
    term: "Issue",
    category: "github",
    meaning: "A post in a repo describing a bug, an idea or a task that needs doing.",
    example: '"Button text is cut off on mobile" #128.',
    aliases: ["issue", "issues"],
    autoTooltip: false,
  },
  {
    id: "good-first-issue",
    term: "Good first issue",
    category: "github",
    meaning: "A label maintainers put on small, well-explained issues that are good for newcomers.",
    example: 'Look for the green "good first issue" label on GitHub.',
    aliases: ["good first issue", "good first issues"],
  },
  {
    id: "assignee",
    term: "Assignee",
    category: "github",
    meaning: "The person an issue is given to. If it has one, someone is already working on it.",
    example: '"Assignees: none" means the issue is still free to take.',
    aliases: ["assignee", "assignees", "assigned"],
  },
  {
    id: "label",
    term: "Label",
    category: "github",
    meaning: "A colored tag on an issue or PR that sorts it, like bug, docs or good first issue.",
    example: "Filter issues by the documentation label to find writing tasks.",
    aliases: ["label", "labels"],
    autoTooltip: false,
  },
  {
    id: "milestone",
    term: "Milestone",
    category: "github",
    meaning: "A group of issues and PRs that should be finished for one goal or version.",
    example: 'The "v3.0" milestone shows 12 of 20 issues closed.',
    aliases: ["milestone", "milestones"],
  },
  {
    id: "pull-request",
    term: "Pull request (PR)",
    category: "github",
    meaning: "A request asking the maintainers to add your changes to their project.",
    example: "You open a PR from your-name:fix-issue-42 into excalidraw:main.",
    aliases: ["pull request", "pull requests", "PR", "PRs"],
  },
  {
    id: "draft-pr",
    term: "Draft pull request",
    category: "github",
    meaning: "A PR marked as not ready yet, so you can share work in progress and ask early questions.",
    example: 'Choose "Create draft pull request" in the green button\'s menu.',
    aliases: ["draft pull request", "draft PR", "draft PRs"],
  },
  {
    id: "requested-changes",
    term: "Requested changes",
    category: "github",
    meaning: "A review that says your PR needs some fixes before it can be merged. Totally normal!",
    example: '"Changes requested: please rename this variable."',
    aliases: ["requested changes", "request changes", "changes requested"],
  },
  {
    id: "approve",
    term: "Approve",
    category: "github",
    meaning: "A review that says your PR looks good and can be merged.",
    example: "A green check with “approved these changes” appears on your PR.",
    aliases: ["approve", "approved", "approval"],
    autoTooltip: false,
  },
  {
    id: "merge",
    term: "Merge",
    category: "github",
    meaning: "Adding the changes from a pull request into the main project. This is the goal!",
    example: "Your PR shows a purple “Merged” badge once a maintainer merges it.",
    aliases: ["merge", "merged", "merges"],
  },
  {
    id: "squash-merge",
    term: "Squash and merge",
    category: "github",
    meaning: "Merging a PR as one single commit, even if it had many small commits.",
    example: "Your 6 commits become one: “Fix #42: update setup guide”.",
    aliases: ["squash and merge", "squash", "squashed"],
  },
  {
    id: "closing-keywords",
    term: "Closing keywords (Closes #123)",
    category: "github",
    meaning: "Words in a PR description that close the issue automatically when the PR is merged.",
    example: "Writing “Closes #42” links your PR to issue #42.",
    aliases: ["closing keyword", "closing keywords"],
  },
  {
    id: "mention",
    term: "Mention (@username)",
    category: "github",
    meaning: "Typing @ and someone's username to notify them in a comment.",
    example: "“@maintainer could I work on this?”",
    aliases: ["mention", "mentions"],
    autoTooltip: false,
  },
  {
    id: "discussions",
    term: "GitHub Discussions",
    category: "github",
    meaning: "A forum tab inside a repo for questions and ideas that aren't issues.",
    example: "Ask “How do I run the tests on Windows?” in Discussions.",
    aliases: ["GitHub Discussions", "discussions"],
  },

  // ---- Code quality ---------------------------------------------------------
  {
    id: "review",
    term: "Review (code review)",
    category: "quality",
    meaning: "When maintainers read your pull request and comment, ask for changes or approve it.",
    example: '"Looks good! Could you also add a test?" is a review comment.',
    aliases: ["review", "reviews", "reviewer", "code review", "code reviews"],
  },
  {
    id: "ci",
    term: "CI / checks",
    category: "quality",
    meaning: "Automatic tests and tools that run on every PR. A green check means they passed.",
    example: "A red ✗ next to “build” means something broke; click Details to see why.",
    aliases: ["CI", "CI checks"],
  },
  {
    id: "tests",
    term: "Tests",
    category: "quality",
    meaning: "Small programs that check the code still does what it should.",
    example: "npm test or pytest runs the project's tests.",
    aliases: ["tests", "test"],
    autoTooltip: false,
  },
  {
    id: "linter",
    term: "Linter",
    category: "quality",
    meaning: "A tool that points out style problems and likely mistakes in code.",
    example: "ESLint, Ruff and flake8 are linters.",
    aliases: ["linter", "linters", "lint"],
  },
  {
    id: "changelog",
    term: "Changelog",
    category: "quality",
    meaning: "A file that lists what changed in each version of a project.",
    example: "CHANGELOG.md: “2.1.0: Fixed broken links in the setup guide.”",
    aliases: ["changelog", "CHANGELOG"],
  },

  // ---- Community ------------------------------------------------------------
  {
    id: "open-source",
    term: "Open source",
    category: "community",
    meaning: "Software whose code is public, so anyone can read it, use it and help improve it.",
    example: "Python, React and VS Code are open source. You can read every line on GitHub.",
    aliases: ["open source", "open-source"],
  },
  {
    id: "maintainer",
    term: "Maintainer",
    category: "community",
    meaning: "A person who looks after a project: they review pull requests and decide what gets merged.",
    example: "A maintainer might reply: “Sure, I've assigned this issue to you!”",
    aliases: ["maintainer", "maintainers"],
  },
  {
    id: "contributor",
    term: "Contributor",
    category: "community",
    meaning: "Anyone who has had a change merged into a project. After your first merge, that's you.",
    example: "Your avatar appears in the repo's Contributors list.",
    aliases: ["contributor", "contributors"],
  },
  {
    id: "readme",
    term: "README",
    category: "community",
    meaning: "The front page of a repo: what the project is and how to install and run it.",
    example: "README.md is shown under the file list on every GitHub repo.",
    aliases: ["README"],
  },
  {
    id: "contributing",
    term: "CONTRIBUTING",
    category: "community",
    meaning: "A file with the project's rules for contributors: setup, code style, how to open a PR.",
    example: "CONTRIBUTING.md might say: “Run npm test before opening a PR.”",
    aliases: ["CONTRIBUTING"],
  },
  {
    id: "license",
    term: "License",
    category: "community",
    meaning: "The rules for how others may use, change and share the code.",
    example: "MIT and Apache-2.0 are common open-source licenses.",
    aliases: ["license", "licenses"],
  },
  {
    id: "code-of-conduct",
    term: "Code of Conduct",
    category: "community",
    meaning: "The project's rules for treating each other kindly and what happens if someone doesn't.",
    example: "CODE_OF_CONDUCT.md: “Be respectful. No harassment.”",
    aliases: ["code of conduct"],
  },
  {
    id: "issue-template",
    term: "Issue template",
    category: "community",
    meaning: "A ready-made form for new issues, so people give the details maintainers need.",
    example: "“Steps to reproduce / What did you expect? / What happened?”",
    aliases: ["issue template", "issue templates"],
  },
  {
    id: "pr-template",
    term: "PR template",
    category: "community",
    meaning: "A checklist that fills in every new pull request description.",
    example: "“- [ ] I ran the tests  - [ ] I updated the docs”",
    aliases: ["PR template", "PR templates", "pull request template"],
  },
  {
    id: "hacktoberfest",
    term: "Hacktoberfest",
    category: "community",
    meaning: "A yearly event in October that celebrates open source and encourages first contributions.",
    example: "Repos with the hacktoberfest topic welcome newcomers in October.",
    aliases: ["Hacktoberfest"],
  },
  {
    id: "gsoc",
    term: "Google Summer of Code (GSoC)",
    category: "community",
    meaning: "A paid summer program where students work on open-source projects with a mentor.",
    example: "Many GSoC projects ask for a small merged PR before you apply.",
    aliases: ["Google Summer of Code", "GSoC"],
  },
  {
    id: "sponsor",
    term: "Sponsor",
    category: "community",
    meaning: "Giving money to a project or maintainer to support their work.",
    example: "The pink “Sponsor” button on a repo leads to GitHub Sponsors.",
    aliases: ["sponsor", "sponsors"],
    autoTooltip: false,
  },

  // ---- FirstCommit words ----------------------------------------------------
  {
    id: "skill-profile",
    term: "Skill Profile",
    category: "firstcommit",
    meaning: "What FirstCommit knows about you: your year, subjects, languages and level in each.",
    example: "Python Level 2, JavaScript Level 1, interested in Web.",
    aliases: ["Skill Profile"],
  },
  {
    id: "level",
    term: "Level",
    category: "firstcommit",
    meaning: "Your skill in one language from 1 to 5, from your GitHub repos, the skill check and merged PRs.",
    example: "“Level 3: 5 repos in Python, 4/5 on skill check.”",
    aliases: ["level", "levels"],
    autoTooltip: false,
  },
  {
    id: "difficulty-rating",
    term: "Difficulty rating",
    category: "firstcommit",
    meaning: "Easy, Medium or Hard for an issue, rated by AI for your level (or estimated with simple rules).",
    example: "✦ Easy means AI rated it; “Easy · est.” means a rule-based guess.",
    aliases: ["difficulty rating", "difficulty badge"],
  },
  {
    id: "fits-your-level",
    term: "Fits your level",
    category: "firstcommit",
    meaning: "An issue you can probably finish: Easy at any level, Medium from Level 3, Hard at Level 5.",
    example: "The “✦ Fits you” chip on an issue row.",
    aliases: ["fits your level", "fits you"],
  },
  {
    id: "friendliness-score",
    term: "Friendliness Score",
    category: "firstcommit",
    meaning: "A 0–100 score from real GitHub data that shows how likely a repo is to welcome and merge your first PR.",
    example: "“82 · Very friendly”: 8 first-timers merged lately, PRs merged in about 3 days.",
    aliases: ["Friendliness Score", "friendliness"],
  },
  {
    id: "journey",
    term: "Journey",
    category: "firstcommit",
    meaning: "Your saved issues and how far each one got: Interested, Working, PR opened, Merged.",
    example: "Set an issue to Merged in My Journey to level up.",
    aliases: ["journey"],
    autoTooltip: false,
  },
];

const byAlias = new Map<string, GlossaryTerm>();
for (const t of GLOSSARY) {
  if (t.autoTooltip === false) continue;
  for (const a of t.aliases) byAlias.set(a.toLowerCase(), t);
}

/** Find a term by id. */
export function getTerm(id: string) {
  return GLOSSARY.find((t) => t.id === id);
}

/** Find a term from a word in normal text (e.g. "PRs" → Pull request). */
export function termForWord(word: string) {
  return byAlias.get(word.toLowerCase());
}

// One regex for all aliases, longest first so "merge conflict" wins over "merge".
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
export const TERM_PATTERN = new RegExp(
  `\\b(${[...byAlias.keys()].sort((a, b) => b.length - a.length).map(escape).join("|")})\\b`,
  "gi",
);
