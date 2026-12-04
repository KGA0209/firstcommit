// Small helpers for showing Journey progress (no logic changes: read-only views of saved issues).

import type { SavedIssue } from "./types";

/** The 9 steps of the first PR checklist (same ids and order as PrChecklist), with a short name. */
export const CHECKLIST_STEPS = [
  { id: "comment", short: "ask to work on it" },
  { id: "fork", short: "fork the repo" },
  { id: "clone", short: "clone your fork" },
  { id: "branch", short: "create a branch" },
  { id: "change", short: "make the change" },
  { id: "commit", short: "commit" },
  { id: "push", short: "push" },
  { id: "pr", short: "open the PR" },
  { id: "review", short: "answer reviews" },
] as const;

export function checklistDone(item: SavedIssue) {
  return CHECKLIST_STEPS.filter((s) => item.checklist?.[s.id]).length;
}

export function nextStep(item: SavedIssue) {
  return CHECKLIST_STEPS.find((s) => !item.checklist?.[s.id])?.short;
}

/** The issue to "continue": most recently updated one that is being worked on (else any not merged). */
export function continueItem(saved: SavedIssue[] | undefined): SavedIssue | undefined {
  if (!saved?.length) return undefined;
  const byDate = [...saved].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  return (
    byDate.find((s) => s.status === "working" || s.status === "pr_opened") ?? byDate.find((s) => s.status !== "merged")
  );
}

/** "owner/repo#12" → link to our issue page */
export function issueHref(key: string) {
  const match = /^([^/]+)\/([^#]+)#(\d+)$/.exec(key);
  return match ? `/issues/${match[1]}/${match[2]}/${match[3]}` : "/issues";
}
