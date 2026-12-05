// GET /api/issues?languages=Python&domain=Web&page=1&issueLang=en   (optional: &repo=owner/name)
//
// Smart issue search:
//  1. Ask GitHub for open, unassigned beginner issues with no linked PR,
//     in the chosen language, updated in the last 90 days.
//  2. Detect the human language of each issue (English, Chinese, ...) and keep
//     only the chosen one (issueLang, default English; "any" keeps all).
//  3. Look up each remaining repo (stars, topics) and drop repos with < 5 stars (spam filter).
//  4. Keep issues whose repo matches the chosen domain. If none match,
//     fall back to language only and add a note.
//  5. If GitHub fails, return the saved example issues instead.

import { type NextRequest } from "next/server";
import {
  BEGINNER_LABELS,
  cachedGithub,
  daysAgo,
  GitHubError,
  languageQualifier,
} from "@/lib/server/github";
import { TTL } from "@/lib/server/cache";
import { DOMAIN_LANGUAGES, DOMAIN_TOPICS } from "@/lib/constants";
import { estimateDifficulty } from "@/lib/difficulty";
import { detectIssueLanguage } from "@/lib/server/issue-language";
import { matchesIssueLanguage, toIssueLanguage, type IssueLanguage } from "@/lib/issueLanguages";
import type { FeedIssue, IssuesResponse } from "@/lib/types";
import fallbackIssues from "@/data/fallback-issues.json";

// We ask for 50 and show the ones that pass our filters. More than before (30),
// because the language filter removes some. Search results are cached for 10 minutes.
const PER_PAGE = 50;

interface GhIssue {
  id: number;
  number: number;
  title: string;
  html_url: string;
  body: string | null;
  labels: { name: string; color: string }[];
  comments: number;
  created_at: string;
  updated_at: string;
  repository_url: string;
  assignee: unknown;
  pull_request?: unknown;
}
interface GhSearch {
  total_count: number;
  items: GhIssue[];
}
interface GhRepo {
  full_name: string;
  stargazers_count: number;
  language: string | null;
  description: string | null;
  topics?: string[];
  archived: boolean;
}

function matchesDomain(issue: FeedIssue, domain: string) {
  const topics = DOMAIN_TOPICS[domain];
  if (!topics) return true;
  // Some languages already tell us the domain (e.g. an HTML repo is a Web project)
  if (issue.repoLanguage && DOMAIN_LANGUAGES[domain]?.includes(issue.repoLanguage)) return true;
  const repoTopics = issue.repoTopics.map((t) => t.toLowerCase());
  const desc = issue.repoDescription.toLowerCase();
  return topics.some((t) => repoTopics.includes(t) || desc.includes(t.replace(/-/g, " ")));
}

function fallbackResponse(language: string, page: number, reason: string, issueLang: IssueLanguage): IssuesResponse {
  const all = (fallbackIssues as FeedIssue[]).map((i) => ({ ...i, difficulty: estimateDifficulty(i) }));
  const sameLang = all.filter((i) => i.repoLanguage?.toLowerCase() === language.toLowerCase());
  const pool = page > 1 ? [] : sameLang.length > 0 ? sameLang : all;
  // The saved examples are all in English (lang: "en")
  const issues = pool.filter((i) => matchesIssueLanguage(i.lang, issueLang));
  return {
    issues,
    totalCount: issues.length,
    hasMore: false,
    page,
    source: "fallback",
    note: `Showing saved examples. ${reason}`,
    issueLanguage: issueLang,
    otherLanguageCount: pool.length - issues.length,
  };
}

export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const language = (params.get("languages") ?? "").split(",")[0].trim();
  const domain = params.get("domain")?.trim() ?? "";
  const repo = params.get("repo")?.trim() ?? "";
  const page = Math.max(1, Math.min(20, Number(params.get("page")) || 1));
  const issueLang = toIssueLanguage(params.get("issueLang") ?? "en");

  // Build the GitHub search query
  const parts = [
    "is:issue",
    "is:open",
    "no:assignee",
    "-linked:pr",
    "archived:false",
    BEGINNER_LABELS,
    `updated:>${daysAgo(90)}`,
  ];
  if (/^[\w.-]+\/[\w.-]+$/.test(repo)) parts.push(`repo:${repo}`);
  else if (language) parts.push(languageQualifier(language));
  const q = encodeURIComponent(parts.join(" "));

  let search: GhSearch;
  try {
    search = await cachedGithub<GhSearch>(
      `/search/issues?q=${q}&sort=updated&order=desc&per_page=${PER_PAGE}&page=${page}`,
      TTL.search,
    );
  } catch (err) {
    const reason =
      err instanceof GitHubError && err.rateLimited
        ? "GitHub is rate-limiting us right now."
        : "GitHub could not be reached.";
    return Response.json(fallbackResponse(language, page, reason, issueLang));
  }

  // Human language of each issue (title + start of the body). Issues in other languages are dropped
  // here, before the repo lookups, so we don't spend GitHub requests on them.
  const seen = new Set<number>();
  let otherLanguageCount = 0;
  const items: (GhIssue & { lang: string })[] = [];
  for (const item of search.items) {
    if (seen.has(item.id) || item.assignee || item.pull_request) continue;
    seen.add(item.id);
    const lang = detectIssueLanguage(item.title, item.body);
    if (!matchesIssueLanguage(lang, issueLang)) {
      otherLanguageCount++;
      continue;
    }
    items.push({ ...item, lang });
  }

  // Look up each repo once (cached for 30 minutes)
  const repoNames = [...new Set(items.map((i) => i.repository_url.split("/repos/")[1]))];
  // 10 at a time: GitHub blocks bursts of many requests at once ("secondary rate limit")
  const repos = new Map<string, GhRepo>();
  for (let i = 0; i < repoNames.length; i += 10) {
    const chunk = repoNames.slice(i, i + 10);
    const results = await Promise.allSettled(chunk.map((name) => cachedGithub<GhRepo>(`/repos/${name}`, TTL.repo)));
    results.forEach((r, idx) => {
      if (r.status === "fulfilled") repos.set(chunk[idx], r.value);
    });
  }

  const issues: FeedIssue[] = [];
  for (const item of items) {
    const fullName = item.repository_url.split("/repos/")[1];
    const info = repos.get(fullName);
    // Spam filter: skip tiny or archived repos (keep the issue if we couldn't look the repo up)
    if (info && (info.stargazers_count < 5 || info.archived)) continue;
    const [owner, repoName] = fullName.split("/");
    const body = (item.body ?? "").slice(0, 1500);
    const issue: FeedIssue = {
      id: item.id,
      key: `${fullName}#${item.number}`,
      owner,
      repo: repoName,
      number: item.number,
      title: item.title,
      url: item.html_url,
      body,
      labels: item.labels.map((l) => ({ name: l.name, color: l.color })),
      comments: item.comments,
      createdAt: item.created_at,
      updatedAt: item.updated_at,
      repoStars: info?.stargazers_count ?? -1,
      repoLanguage: info?.language ?? (language || null),
      repoDescription: info?.description ?? "",
      repoTopics: info?.topics ?? [],
      lang: item.lang,
    };
    issue.difficulty = estimateDifficulty(issue);
    issues.push(issue);
  }

  // Domain filter. Matching issues come first and get a tag.
  // If fewer than 5 match, we fill up with other issues in the same language (and say so).
  let result = issues;
  let note: string | undefined;
  if (domain && domain !== "Any" && !repo) {
    const matched = issues.filter((i) => matchesDomain(i, domain));
    const others = issues.filter((i) => !matchesDomain(i, domain));
    matched.forEach((i) => (i.domainMatch = domain));
    if (matched.length >= 5 || others.length === 0) {
      result = matched;
    } else if (matched.length > 0) {
      result = [...matched, ...others];
      note = `Only ${matched.length} ${domain} match${matched.length === 1 ? "" : "es"} right now, so other ${language} beginner issues are listed after ${matched.length === 1 ? "it" : "them"}.`;
    } else if (issues.length > 0) {
      note = `No ${domain} issues for ${language || "this language"} right now, so we're showing all ${language} beginner issues.`;
    }
  }

  const body: IssuesResponse = {
    issues: result,
    totalCount: search.total_count,
    hasMore: search.items.length === PER_PAGE && page * PER_PAGE < Math.min(search.total_count, 1000),
    page,
    source: "live",
    note,
    issueLanguage: issueLang,
    otherLanguageCount,
  };
  return Response.json(body);
}
