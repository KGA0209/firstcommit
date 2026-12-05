// Collects the real GitHub numbers behind the Repo Friendliness Score (formula: src/lib/friendliness.ts).
// Every part is fetched on its own: if one request fails, that factor becomes "unknown"
// and the others still count. Results are cached for 6 hours per repo.

import { BEGINNER_LABELS, cachedGithub, daysAgo, githubGraphQL } from "./github";
import { getCache, getStale, setCache, TTL } from "./cache";
import { unknownHealth, type CommunityFiles, type RepoHealth } from "@/lib/friendliness";
import savedHealth from "@/data/fallback-friendliness.json";

const SIX_HOURS = 6 * 60 * 60 * 1000;
const DAY = 24 * 60 * 60 * 1000;

interface GhRepo {
  pushed_at: string;
}
interface GhPull {
  user: { login: string; type: string } | null;
  author_association: string;
  created_at: string;
  updated_at: string;
  merged_at: string | null;
}
interface GhCommunity {
  health_percentage: number;
  files: {
    contributing: unknown;
    code_of_conduct: unknown;
    code_of_conduct_file?: unknown;
    pull_request_template: unknown;
    issue_template: unknown;
    license: unknown;
  };
}

/** Run a request; on any error return null (= unknown). */
async function maybe<T>(work: () => Promise<T>): Promise<T | null> {
  try {
    return await work();
  } catch {
    return null;
  }
}

const daysBetween = (from: string, to: string | number) => (new Date(to).getTime() - new Date(from).getTime()) / DAY;

function median(values: number[]) {
  const s = [...values].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

// People who already belong to the project are not newcomers
const INSIDERS = new Set(["OWNER", "MEMBER", "COLLABORATOR"]);
const LABELS = JSON.stringify(["good first issue", "good-first-issue", "beginner", "easy", "first-timers-only"]);

/**
 * Newcomer merges: how many people got their FIRST pull request merged in the last 90 days.
 * GitHub labels merged authors as "CONTRIBUTOR" (what they are now), not "FIRST_TIME_CONTRIBUTOR",
 * so we check it ourselves: for each recent outside author (up to 30), one GraphQL search asks
 * "did this person have any PR merged here before the 90 days?". No → it was their first.
 * The same GraphQL request also counts open good first issues. Needs GITHUB_TOKEN.
 */
async function newcomersAndGoodFirstIssues(owner: string, name: string, merged: GhPull[]) {
  const since = daysAgo(90);
  const recent = merged.filter((p) => p.merged_at && p.merged_at >= since && p.user && p.user.type !== "Bot");
  const alreadyFirst = new Set(
    recent.filter((p) => p.author_association === "FIRST_TIME_CONTRIBUTOR" || p.author_association === "FIRST_TIMER").map((p) => p.user!.login),
  );
  const toCheck = [...new Set(recent.filter((p) => !INSIDERS.has(p.author_association)).map((p) => p.user!.login))]
    .filter((login) => !alreadyFirst.has(login))
    .slice(0, 30);

  const repoQ = `repo:${owner}/${name}`;
  const fields = [
    `gfi: repository(owner: ${JSON.stringify(owner)}, name: ${JSON.stringify(name)}) { issues(states: OPEN, labels: ${LABELS}) { totalCount } }`,
    ...toCheck.map(
      (login, i) => `a${i}: search(type: ISSUE, first: 0, query: ${JSON.stringify(`${repoQ} is:pr is:merged author:${login} merged:<${since}`)}) { issueCount }`,
    ),
  ];
  const data = await githubGraphQL<Record<string, { issueCount?: number; issues?: { totalCount: number } } | null>>(`{ ${fields.join("\n")} }`);
  if (!data) return null;

  const newcomers = alreadyFirst.size + toCheck.filter((_, i) => data[`a${i}`]?.issueCount === 0).length;
  return { newcomers, goodFirstIssues: data.gfi?.issues?.totalCount ?? null };
}

/** Without a token: count good first issues with one search request. */
async function goodFirstIssuesBySearch(owner: string, name: string) {
  const q = encodeURIComponent(`repo:${owner}/${name} is:issue is:open ${BEGINNER_LABELS}`);
  const res = await cachedGithub<{ total_count: number }>(`/search/issues?q=${q}&per_page=1`, TTL.search);
  return res.total_count;
}

async function fetchHealth(owner: string, name: string): Promise<RepoHealth> {
  const base = `/repos/${owner}/${name}`;
  const now = Date.now();

  // 1) Four independent requests at the same time
  const [repo, closed, open, community] = await Promise.all([
    maybe(() => cachedGithub<GhRepo>(base, TTL.repo)), // same path as the issue page, so often cached
    maybe(() => cachedGithub<GhPull[]>(`${base}/pulls?state=closed&sort=updated&direction=desc&per_page=100`, SIX_HOURS)),
    maybe(() => cachedGithub<GhPull[]>(`${base}/pulls?state=open&sort=updated&direction=asc&per_page=100`, SIX_HOURS)),
    maybe(() => cachedGithub<GhCommunity>(`${base}/community/profile`, TTL.repo)),
  ]);

  // Merge speed: median days from opened to merged, for the 30 most recently merged PRs
  const merged = (closed ?? []).filter((p) => p.merged_at).sort((a, b) => b.merged_at!.localeCompare(a.merged_at!));
  const last30 = merged.slice(0, 30);
  const mergeSpeedDays = last30.length ? Math.round(median(last30.map((p) => daysBetween(p.created_at, p.merged_at!))) * 10) / 10 : null;

  // Stale: open PRs with no update for 30+ days (oldest first, sample of 100)
  const staleOpenPRs = open ? open.filter((p) => daysBetween(p.updated_at, now) > 30).length : null;

  const files = community?.files;
  const communityFiles: CommunityFiles | null = community
    ? {
        contributing: Boolean(files?.contributing),
        codeOfConduct: Boolean(files?.code_of_conduct || files?.code_of_conduct_file),
        prTemplate: Boolean(files?.pull_request_template),
        issueTemplate: Boolean(files?.issue_template),
        license: Boolean(files?.license),
        healthPercentage: community.health_percentage ?? 0,
      }
    : null;

  // 2) Newcomers + good first issues (GraphQL); good first issues falls back to search without a token
  const extra = closed ? await maybe(() => newcomersAndGoodFirstIssues(owner, name, merged)) : null;
  const goodFirstIssues = extra?.goodFirstIssues ?? (await maybe(() => goodFirstIssuesBySearch(owner, name)));

  return {
    repo: `${owner}/${name}`,
    activityDays: repo ? Math.max(0, Math.floor(daysBetween(repo.pushed_at, now))) : null,
    newcomerMerges: extra ? extra.newcomers : null,
    mergeSpeedDays,
    staleOpenPRs,
    community: communityFiles,
    goodFirstIssues,
    source: "live",
    checkedAt: new Date(now).toISOString(),
  };
}

const known = (h: RepoHealth) =>
  [h.activityDays, h.newcomerMerges, h.mergeSpeedDays, h.staleOpenPRs, h.community, h.goodFirstIssues].filter((v) => v !== null).length;

const SAVED = savedHealth as Record<string, RepoHealth>;

/**
 * Health numbers for one repo. Never throws.
 * Order: fresh cache → GitHub → older cached result → saved example data → all "unknown".
 */
export async function getRepoHealth(owner: string, name: string): Promise<RepoHealth> {
  const fullName = `${owner}/${name}`;
  const key = `health:${fullName.toLowerCase()}`;
  const cached = getCache<RepoHealth>(key);
  if (cached) return cached;

  const live = await maybe(() => fetchHealth(owner, name));
  const liveKnown = live ? known(live) : 0;
  const saved = Object.entries(SAVED).find(([k]) => k.toLowerCase() === fullName.toLowerCase())?.[1];

  // Mostly worked: cache it for 6 hours
  if (live && liveKnown >= 4) {
    setCache(key, live, SIX_HOURS);
    return live;
  }
  // GitHub is failing (rate limit, offline): use what we had before, then the saved examples
  const stale = getStale<RepoHealth>(key);
  if (stale && known(stale) > liveKnown) return stale;
  if (saved && known(saved) > liveKnown) return saved;
  if (live) {
    setCache(key, live, 5 * 60 * 1000); // try again in 5 minutes
    return live;
  }
  return unknownHealth(fullName);
}
