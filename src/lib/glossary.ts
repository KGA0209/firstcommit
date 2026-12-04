// Open source words in simple English. Used by the /glossary page and by the
// small tooltips (<Glossed> / <Term>) that appear on these words across the app.

export interface GlossaryTerm {
  id: string;
  term: string;
  meaning: string; // one line
  example: string; // tiny example
  aliases: string[]; // words in normal text that should show this tooltip
  autoTooltip?: boolean; // false = too common to underline everywhere (still on the glossary page)
}

export const GLOSSARY: GlossaryTerm[] = [
  {
    id: "open-source",
    term: "Open source",
    meaning: "Software whose code is public, so anyone can read it, use it and help improve it.",
    example: "Python, React and VS Code are open source. You can read every line on GitHub.",
    aliases: ["open source", "open-source"],
  },
  {
    id: "repository",
    term: "Repository (repo)",
    meaning: "A project's folder on GitHub: all its code, files and history.",
    example: "github.com/python/cpython is the repository for the Python language.",
    aliases: ["repository", "repositories", "repo", "repos"],
  },
  {
    id: "fork",
    term: "Fork",
    meaning: "Your own copy of someone else's repo, on your GitHub account, that you're allowed to change.",
    example: "You fork excalidraw/excalidraw and get your-name/excalidraw.",
    aliases: ["fork", "forked", "forking"],
  },
  {
    id: "clone",
    term: "Clone",
    meaning: "Download a repo from GitHub to your laptop so you can work on it.",
    example: "git clone https://github.com/your-name/excalidraw.git",
    aliases: ["clone", "cloning"],
  },
  {
    id: "branch",
    term: "Branch",
    meaning: "A separate line of work inside a repo, so your changes don't touch the main code until they're ready.",
    example: "git checkout -b fix-issue-42 creates a branch called fix-issue-42.",
    aliases: ["branch", "branches"],
  },
  {
    id: "commit",
    term: "Commit",
    meaning: "A saved snapshot of your changes, with a short message saying what you did.",
    example: 'git commit -m "Fix typo in README"',
    aliases: ["commit", "commits", "committed"],
  },
  {
    id: "push",
    term: "Push",
    meaning: "Upload your commits from your laptop to your repo on GitHub.",
    example: "git push origin fix-issue-42",
    aliases: ["push", "pushed"],
  },
  {
    id: "pull-request",
    term: "Pull request (PR)",
    meaning: "A request asking the maintainers to add your changes to their project.",
    example: "You open a PR from your-name:fix-issue-42 into excalidraw:main.",
    aliases: ["pull request", "pull requests", "PR", "PRs"],
  },
  {
    id: "review",
    term: "Review",
    meaning: "When maintainers read your pull request and comment, ask for changes or approve it.",
    example: '"Looks good! Could you also add a test?" is a review comment.',
    aliases: ["review", "reviews", "reviewer"],
  },
  {
    id: "merge",
    term: "Merge",
    meaning: "Adding the changes from a pull request into the main project. This is the goal!",
    example: "Your PR shows a purple “Merged” badge once a maintainer merges it.",
    aliases: ["merge", "merged", "merges"],
  },
  {
    id: "issue",
    term: "Issue",
    meaning: "A post in a repo describing a bug, an idea or a task that needs doing.",
    example: '"Button text is cut off on mobile" #128.',
    aliases: ["issue", "issues"],
    autoTooltip: false,
  },
  {
    id: "maintainer",
    term: "Maintainer",
    meaning: "A person who looks after a project: they review pull requests and decide what gets merged.",
    example: "A maintainer might reply: “Sure, I've assigned this issue to you!”",
    aliases: ["maintainer", "maintainers"],
  },
  {
    id: "contributor",
    term: "Contributor",
    meaning: "Anyone who has had a change merged into a project. After your first merge, that's you.",
    example: "Your avatar appears in the repo's Contributors list.",
    aliases: ["contributor", "contributors"],
  },
  {
    id: "good-first-issue",
    term: "Good first issue",
    meaning: "A label maintainers put on small, well-explained issues that are good for newcomers.",
    example: 'Look for the green "good first issue" label on GitHub.',
    aliases: ["good first issue", "good first issues"],
  },
  {
    id: "readme",
    term: "README",
    meaning: "The front page of a repo: what the project is and how to install and run it.",
    example: "README.md is shown under the file list on every GitHub repo.",
    aliases: ["README"],
  },
  {
    id: "contributing",
    term: "CONTRIBUTING",
    meaning: "A file with the project's rules for contributors: setup, code style, how to open a PR.",
    example: "CONTRIBUTING.md might say: “Run npm test before opening a PR.”",
    aliases: ["CONTRIBUTING"],
  },
  {
    id: "merge-conflict",
    term: "Merge conflict",
    meaning: "When Git can't combine two changes to the same lines by itself, so you choose which to keep.",
    example: "Git marks the clash with <<<<<<< and >>>>>>> lines in the file.",
    aliases: ["merge conflict", "merge conflicts"],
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
