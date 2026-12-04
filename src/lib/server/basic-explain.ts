// A simple step-by-step guide built WITHOUT AI.
// Used only when Gemini is unavailable and we have no saved explanation,
// so the issue page is still useful instead of broken.

import type { Explanation, IssueDetail } from "@/lib/types";

function firstParagraph(md: string) {
  const text = md
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/[#>*_`]/g, "")
    .split(/\n\s*\n/)
    .map((p) => p.replace(/https?:\/\/\S+/g, "").replace(/\s+/g, " ").trim())
    // a real sentence: at least 8 words once links are removed
    .find((p) => p.split(" ").length >= 8);
  if (!text) return "";
  return text.length > 280 ? `${text.slice(0, 280)}…` : text;
}

export function basicExplanation(d: IssueDetail): Explanation {
  const labels = d.labels.map((l) => l.name.toLowerCase());
  const isDocs = labels.some((l) => l.includes("doc")) || /\b(docs?|readme|typo)\b/i.test(d.title);
  const isBug = labels.some((l) => l.includes("bug"));

  const concepts: Explanation["conceptsToKnow"] = [];
  if (isDocs) concepts.push({ name: "Markdown", why: "Most docs on GitHub are written in Markdown files (.md)." });
  if (isBug) concepts.push({ name: "Reproducing a bug", why: "You need to see the bug happen before you can fix it." });
  if (d.repoInfo.language) {
    concepts.push({ name: `${d.repoInfo.language} basics`, why: `The project is mainly written in ${d.repoInfo.language}.` });
  }
  concepts.push({ name: "Pull requests", why: "You'll send your change to the maintainers as a pull request." });

  const setup: string[] = [];
  if (/npm (install|ci)/i.test(d.readme + d.contributing)) setup.push("The README mentions npm: run `npm install` after cloning.");
  if (/pip install/i.test(d.readme + d.contributing)) setup.push("The README mentions pip: install dependencies with pip (see README).");
  setup.push(d.contributing ? "Read CONTRIBUTING for the project's setup and rules." : "Check the README for setup steps");

  return {
    summary:
      firstParagraph(d.body) ||
      `This issue asks for: "${d.title}". Read the full issue on GitHub to understand what the maintainers expect.`,
    whatToDo: [
      "Read the whole issue and all comments carefully.",
      isBug ? "Run the project and try to make the bug happen yourself." : "Find where in the project this change belongs.",
      "Search the code for words from the issue title to find the right files.",
      isDocs ? "Make the text change and preview it." : "Make a small change and test it locally.",
      "Open a pull request that says “Closes #" + d.number + "” and explains what you changed.",
    ],
    likelyFiles: isDocs ? ["README.md (if the issue is about the README)"] : [],
    conceptsToKnow: concepts.slice(0, 4),
    setupSteps: setup,
    questionsForMaintainer: [
      `Hi! I'd like to work on this issue. Is it still available, and is there anything I should know before starting?`,
    ],
  };
}
