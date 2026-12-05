// Loads everything we know about one issue: the issue, top comments,
// repo info, a trimmed README and CONTRIBUTING guide.
// Used by /api/issue and by the AI routes (so the AI always gets the same context).

import { cachedGithub, GitHubError } from "./github";
import { TTL } from "./cache";
import { detectIssueLanguage } from "./issue-language";
import type { FeedIssue, IssueDetail } from "@/lib/types";
import fallbackIssues from "@/data/fallback-issues.json";

interface GhIssue {
  id: number;
  number: number;
  title: string;
  html_url: string;
  body: string | null;
  state: string;
  assignee: { login: string } | null;
  user: { login: string } | null;
  labels: { name: string; color: string }[];
  comments: number;
  created_at: string;
  updated_at: string;
  pull_request?: unknown;
}
interface GhComment {
  user: { login: string; type?: string } | null;
  body: string | null;
  created_at: string;
}
interface GhRepo {
  description: string | null;
  stargazers_count: number;
  language: string | null;
  default_branch: string;
  html_url: string;
  topics?: string[];
}
interface GhContent {
  content?: string;
  encoding?: string;
}
interface GhCommunity {
  files?: { contributing?: { url?: string } | null };
}

export const NAME_RE = /^[\w.-]{1,100}$/;

export function validIssueParams(owner: string, repo: string, number: string | number) {
  return NAME_RE.test(owner) && NAME_RE.test(repo) && /^\d{1,7}$/.test(String(number));
}

function decode(file: GhContent | null) {
  if (!file?.content) return "";
  try {
    return Buffer.from(file.content, (file.encoding as BufferEncoding) || "base64").toString("utf8");
  } catch {
    return "";
  }
}

// Strip noise (HTML comments, badges, images) so the README text is useful.
function cleanMarkdown(md: string) {
  return md
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/<img[^>]*>/gi, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function cut(text: string, max: number) {
  return text.length > max ? `${text.slice(0, max)}\n\n…` : text;
}

async function optional<T>(path: string): Promise<T | null> {
  try {
    return await cachedGithub<T>(path, TTL.repo);
  } catch {
    return null;
  }
}

export async function getIssueDetail(owner: string, repo: string, number: number): Promise<IssueDetail> {
  const base = `/repos/${owner}/${repo}`;
  try {
    const [issue, repoInfo] = await Promise.all([
      cachedGithub<GhIssue>(`${base}/issues/${number}`, TTL.repo),
      cachedGithub<GhRepo>(base, TTL.repo),
    ]);
    if (issue.pull_request) throw new GitHubError("That number is a pull request, not an issue.", 404);

    const [comments, readmeFile, community] = await Promise.all([
      issue.comments > 0 ? optional<GhComment[]>(`${base}/issues/${number}/comments?per_page=20`) : Promise.resolve([]),
      optional<GhContent>(`${base}/readme`),
      optional<GhCommunity>(`${base}/community/profile`),
    ]);

    // CONTRIBUTING: GitHub tells us where it is (if the repo has one)
    let contributing = "";
    const contribUrl = community?.files?.contributing?.url;
    if (contribUrl?.startsWith("https://api.github.com/")) {
      contributing = decode(await optional<GhContent>(contribUrl.replace("https://api.github.com", "")));
    }

    const topComments = (comments ?? [])
      .filter((c) => c.user?.type !== "Bot" && c.body)
      .slice(0, 5)
      .map((c) => ({ author: c.user?.login ?? "someone", body: cut(c.body ?? "", 1200), createdAt: c.created_at }));

    return {
      id: issue.id,
      key: `${owner}/${repo}#${number}`,
      owner,
      repo,
      number,
      title: issue.title,
      url: issue.html_url,
      body: cut(issue.body ?? "", 8000),
      state: issue.state,
      assignee: issue.assignee?.login ?? null,
      author: issue.user?.login ?? "someone",
      labels: issue.labels.map((l) => ({ name: l.name, color: l.color })),
      comments: issue.comments,
      topComments,
      createdAt: issue.created_at,
      updatedAt: issue.updated_at,
      repoInfo: {
        description: repoInfo.description ?? "",
        stars: repoInfo.stargazers_count,
        language: repoInfo.language,
        defaultBranch: repoInfo.default_branch || "main",
        url: repoInfo.html_url,
        topics: repoInfo.topics ?? [],
      },
      readme: cut(cleanMarkdown(decode(readmeFile)), 5000),
      contributing: cut(cleanMarkdown(contributing), 4000),
      lang: detectIssueLanguage(issue.title, issue.body),
      source: "live",
    };
  } catch (err) {
    // GitHub down or rate-limited: use the saved example if we have this issue
    const saved = (fallbackIssues as FeedIssue[]).find(
      (i) => i.owner.toLowerCase() === owner.toLowerCase() && i.repo.toLowerCase() === repo.toLowerCase() && i.number === number,
    );
    if (saved && !(err instanceof GitHubError && err.status === 404)) return fromFallback(saved);
    throw err;
  }
}

function fromFallback(i: FeedIssue): IssueDetail {
  return {
    id: i.id,
    key: i.key,
    owner: i.owner,
    repo: i.repo,
    number: i.number,
    title: i.title,
    url: i.url,
    body: i.body,
    state: "open",
    assignee: null,
    author: "someone",
    labels: i.labels,
    comments: i.comments,
    topComments: [],
    createdAt: i.createdAt,
    updatedAt: i.updatedAt,
    repoInfo: {
      description: i.repoDescription,
      stars: i.repoStars,
      language: i.repoLanguage,
      defaultBranch: "main",
      url: `https://github.com/${i.owner}/${i.repo}`,
      topics: i.repoTopics,
    },
    readme: "",
    contributing: "",
    lang: i.lang ?? "en",
    source: "fallback",
  };
}
