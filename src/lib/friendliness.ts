// Repo Friendliness Score: how likely a repo is to welcome and merge a beginner's first PR.
// Built only from real GitHub data (see /api/repo-health). Used by both the browser and the server.
//
// Score out of 100:
//   Activity          20  days since the last push
//   Newcomer merges   30  first-time contributors merged in the last 90 days
//   Merge speed       25  median days from opening a PR to merging it
//   Community files   15  CONTRIBUTING, templates, code of conduct, license
//   Good first issues 10  open beginner issues
//   Penalty          -10  max: -1 for every 10 pull requests waiting 30+ days
//
// If GitHub didn't give us a factor ("unknown"), we score the factors we do know
// and scale them up to 100, so a missing number doesn't unfairly lower the score.

export interface CommunityFiles {
  contributing: boolean;
  codeOfConduct: boolean;
  prTemplate: boolean;
  issueTemplate: boolean;
  license: boolean;
  healthPercentage: number;
}

/** Raw numbers from GitHub. null = unknown (that request failed or needs GITHUB_TOKEN). */
export interface RepoHealth {
  repo: string; // "owner/name"
  activityDays: number | null;
  newcomerMerges: number | null;
  mergeSpeedDays: number | null;
  staleOpenPRs: number | null;
  community: CommunityFiles | null;
  goodFirstIssues: number | null;
  source: "live" | "saved"; // saved = precomputed example data (demo / GitHub unavailable)
  checkedAt: string;
}

export type FriendlinessTone = "ok" | "med" | "hard" | "unknown";

export interface FactorLine {
  good: boolean | null; // ✓ = true, – = false, null = unknown
  text: string;
}

export interface Friendliness {
  score: number | null; // null = not enough data
  label: string;
  tone: FriendlinessTone;
  verdict: string;
  lines: FactorLine[];
}

/** A score of 60+ counts as "friendly" (used by the filters and by Home). */
export const FRIENDLY_MIN = 60;

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

// ---- Points for each factor -------------------------------------------------

function activityPoints(days: number) {
  if (days <= 7) return 20;
  if (days <= 30) return 14;
  if (days <= 90) return 7;
  return 0;
}

function newcomerPoints(n: number) {
  if (n >= 10) return 30;
  if (n >= 5) return 22;
  if (n >= 2) return 14;
  if (n === 1) return 7;
  return 0;
}

function speedPoints(days: number) {
  if (days <= 3) return 25;
  if (days <= 7) return 18;
  if (days <= 21) return 10;
  return 3;
}

function communityPoints(c: CommunityFiles) {
  return (c.contributing ? 6 : 0) + (c.prTemplate || c.issueTemplate ? 4 : 0) + (c.codeOfConduct ? 3 : 0) + (c.license ? 2 : 0);
}

function goodFirstIssuePoints(n: number) {
  if (n >= 10) return 10;
  if (n >= 3) return 6;
  if (n >= 1) return 3;
  return 0;
}

// ---- Labels -----------------------------------------------------------------

export function friendlinessLabel(score: number | null): { label: string; tone: FriendlinessTone } {
  if (score === null) return { label: "Score unavailable", tone: "unknown" };
  if (score >= 80) return { label: "Very friendly", tone: "ok" };
  if (score >= 60) return { label: "Friendly", tone: "ok" };
  if (score >= 40) return { label: "Okay", tone: "med" };
  return { label: "Tough for beginners", tone: "hard" };
}

function verdictFor(score: number | null) {
  if (score === null) return "We couldn't check this repo right now.";
  if (score >= 60) return "Good place for your first contribution.";
  if (score >= 40) return "Okay for a first contribution, but reviews may take a while.";
  return "Expect slow reviews here.";
}

// ---- The score --------------------------------------------------------------

export function scoreRepo(h: RepoHealth): Friendliness {
  let earned = 0;
  let possible = 0; // max points of the factors we know
  const lines: FactorLine[] = [];
  const add = (points: number, max: number) => {
    earned += points;
    possible += max;
  };

  // Activity (20)
  if (h.activityDays !== null) {
    const d = h.activityDays;
    add(activityPoints(d), 20);
    lines.push({
      good: d <= 30,
      text: d <= 1 ? "Code was updated in the last day" : d <= 30 ? `Code was updated ${d} days ago` : `No code updates for ${d} days`,
    });
  } else lines.push({ good: null, text: "Couldn't check when the code was last updated" });

  // Newcomer merges (30)
  if (h.newcomerMerges !== null) {
    const n = h.newcomerMerges;
    add(newcomerPoints(n), 30);
    lines.push({
      good: n > 0,
      text: n > 0
        ? `${plural(n, "first-time contributor")} got merged in the last 90 days`
        : "No first-time contributors got merged in the last 90 days",
    });
  } else lines.push({ good: null, text: "Couldn't check how many first-time contributors got merged" });

  // Merge speed (25)
  if (h.mergeSpeedDays !== null) {
    const d = h.mergeSpeedDays;
    add(speedPoints(d), 25);
    const time = d < 1 ? "within a day" : `in about ${plural(Math.round(d), "day")}`;
    lines.push({ good: d <= 7, text: d <= 21 ? `PRs are usually merged ${time}` : `PRs usually take about ${Math.round(d)} days to get merged` });
  } else lines.push({ good: null, text: "Couldn't check how fast PRs get merged" });

  // Community files (15)
  if (h.community) {
    const c = h.community;
    add(communityPoints(c), 15);
    const has = [
      c.contributing && "a CONTRIBUTING guide",
      c.prTemplate ? "a PR template" : c.issueTemplate && "issue templates",
      c.codeOfConduct && "a code of conduct",
    ].filter(Boolean) as string[];
    lines.push({
      good: c.contributing,
      text: has.length ? `Has ${has.length > 1 ? `${has.slice(0, -1).join(", ")} and ${has.at(-1)}` : has[0]}` : "No CONTRIBUTING guide or templates",
    });
  } else lines.push({ good: null, text: "Couldn't check the CONTRIBUTING guide and templates" });

  // Good first issues (10)
  if (h.goodFirstIssues !== null) {
    const n = h.goodFirstIssues;
    add(goodFirstIssuePoints(n), 10);
    lines.push({ good: n > 0, text: n > 0 ? `${n >= 100 ? "100+" : n} open good first issue${n === 1 ? "" : "s"}` : "No open good first issues" });
  }

  // Not enough data to be fair (less than half of the points could be checked)
  if (possible < 50) {
    const { label, tone } = friendlinessLabel(null);
    return { score: null, label, tone, verdict: verdictFor(null), lines };
  }

  // Penalty: -1 per 10 stale open PRs, at most -10
  let penalty = 0;
  if (h.staleOpenPRs !== null) {
    penalty = Math.min(10, Math.floor(h.staleOpenPRs / 10));
    if (h.staleOpenPRs >= 10) {
      lines.push({ good: false, text: `${h.staleOpenPRs >= 100 ? "100+" : h.staleOpenPRs} pull requests waiting more than 30 days` });
    } else {
      lines.push({ good: true, text: "Few pull requests are left waiting" });
    }
  }

  const score = Math.max(0, Math.min(100, Math.round((earned / possible) * 100) - penalty));
  const { label, tone } = friendlinessLabel(score);
  return { score, label, tone, verdict: verdictFor(score), lines };
}

/** Everything unknown: used while nothing could be checked. */
export function unknownHealth(repo: string): RepoHealth {
  return {
    repo,
    activityDays: null,
    newcomerMerges: null,
    mergeSpeedDays: null,
    staleOpenPRs: null,
    community: null,
    goodFirstIssues: null,
    source: "live",
    checkedAt: new Date().toISOString(),
  };
}
