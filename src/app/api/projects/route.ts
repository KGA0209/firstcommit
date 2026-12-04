// GET /api/projects?domain=Web&languages=Python
//
// Recommended beginner-friendly repos:
//  - GitHub repo search: good-first-issues:>5, not archived, pushed in the last 60 days,
//    in the student's language, with a topic from the chosen domain. Sorted by stars, top 12.
//  - One search per domain topic (GitHub can't OR topics), merged and de-duplicated.
//  - Beginner issue counts come from one GraphQL request (only if GITHUB_TOKEN is set);
//    repos with 0 are hidden.
//  - If GitHub fails, we return the saved example projects.
// Ranking is only fit (language + domain) and activity, never brand.

import { type NextRequest } from "next/server";
import { cachedGithub, daysAgo, githubGraphQL, languageQualifier } from "@/lib/server/github";
import { getCache, setCache, TTL } from "@/lib/server/cache";
import { PROJECT_TOPICS } from "@/lib/constants";
import type { Project, ProjectsResponse } from "@/lib/types";
import fallbackProjects from "@/data/fallback-projects.json";

interface GhRepo {
  id: number;
  full_name: string;
  name: string;
  owner: { login: string; avatar_url: string };
  description: string | null;
  stargazers_count: number;
  language: string | null;
  topics?: string[];
  html_url: string;
  pushed_at: string;
  archived: boolean;
  fork: boolean;
}

async function searchRepos(language: string, topic?: string) {
  const parts = ["good-first-issues:>5", "archived:false", `pushed:>${daysAgo(60)}`];
  if (language) parts.push(languageQualifier(language));
  if (topic) parts.push(`topic:${topic}`);
  const q = encodeURIComponent(parts.join(" "));
  const res = await cachedGithub<{ items: GhRepo[] }>(
    `/search/repositories?q=${q}&sort=stars&order=desc&per_page=16`,
    TTL.search,
  );
  return res.items;
}

function toProject(r: GhRepo): Project {
  return {
    id: r.id,
    fullName: r.full_name,
    owner: r.owner.login,
    name: r.name,
    avatarUrl: r.owner.avatar_url,
    description: r.description ?? "",
    stars: r.stargazers_count,
    language: r.language,
    topics: r.topics ?? [],
    goodFirstIssues: null,
    url: r.html_url,
    pushedAt: r.pushed_at,
  };
}

// The same beginner labels the issue feed searches for
const LABELS = JSON.stringify(["good first issue", "good-first-issue", "beginner", "easy", "first-timers-only"]);

// Count open beginner issues for all projects in one GraphQL request.
async function addGoodFirstIssueCounts(projects: Project[]) {
  if (projects.length === 0) return;
  const fields = projects
    .map(
      (p, i) =>
        `r${i}: repository(owner: ${JSON.stringify(p.owner)}, name: ${JSON.stringify(p.name)}) { issues(states: OPEN, labels: ${LABELS}) { totalCount } }`,
    )
    .join("\n");
  const data = await githubGraphQL<Record<string, { issues: { totalCount: number } } | null>>(`{ ${fields} }`);
  if (!data) return;
  projects.forEach((p, i) => {
    const count = data[`r${i}`]?.issues.totalCount;
    if (typeof count === "number") p.goodFirstIssues = count;
  });
}

function fallback(language: string, reason: string): ProjectsResponse {
  const all = fallbackProjects as Project[];
  const same = all.filter((p) => p.language?.toLowerCase() === language.toLowerCase());
  return { projects: same.length ? same : all, source: "fallback", note: `Showing saved example projects. ${reason}` };
}

export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const language = (params.get("languages") ?? "").split(",")[0].trim().slice(0, 30);
  const domain = params.get("domain")?.trim() ?? "Any";
  const cacheKey = `projects:${language.toLowerCase()}:${domain}`;
  const cached = getCache<ProjectsResponse>(cacheKey);
  if (cached) return Response.json(cached);

  const topics = PROJECT_TOPICS[domain] ?? [];
  let note: string | undefined;
  let repos: GhRepo[];
  try {
    const results = topics.length
      ? (await Promise.allSettled(topics.map((t) => searchRepos(language, t))))
          .flatMap((r) => (r.status === "fulfilled" ? r.value : []))
      : await searchRepos(language);
    repos = results;
    // Nothing for this domain + language: show the language's projects instead
    if (repos.length === 0 && topics.length) {
      repos = await searchRepos(language);
      if (repos.length) note = `No ${domain} projects in ${language} right now, so here are other active ${language} projects.`;
    }
  } catch {
    return Response.json(fallback(language, "GitHub is unavailable right now."));
  }

  // De-duplicate, drop forks, sort by stars, keep 12
  const seen = new Set<number>();
  const candidates = repos
    .filter((r) => !r.fork && !r.archived && !seen.has(r.id) && seen.add(r.id))
    .sort((a, b) => b.stargazers_count - a.stargazers_count)
    .slice(0, 16) // a few extra, in case some have no beginner issues
    .map(toProject);

  await addGoodFirstIssueCounts(candidates);
  // GitHub's repo search sometimes lists repos that have no beginner-labelled issues left: hide those
  const projects = candidates.filter((p) => p.goodFirstIssues !== 0).slice(0, 12);

  const body: ProjectsResponse = { projects, source: "live", note };
  setCache(cacheKey, body, TTL.search);
  return Response.json(body);
}
