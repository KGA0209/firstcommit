// Helper for calling the GitHub REST API from server routes only.
// Uses GITHUB_TOKEN if set (raises the limit from 60 to 5000 requests/hour).

import { getCache, getStale, setCache } from "./cache";

export class GitHubError extends Error {
  status: number;
  rateLimited: boolean;
  constructor(message: string, status: number, rateLimited = false) {
    super(message);
    this.status = status;
    this.rateLimited = rateLimited;
  }
}

export async function githubFetch<T>(path: string): Promise<T> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "FirstCommit-App",
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  let res: Response;
  try {
    res = await fetch(`https://api.github.com${path}`, {
      headers,
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
  } catch {
    throw new GitHubError("Could not reach GitHub. Check your internet connection.", 503);
  }

  if (!res.ok) {
    const rateLimited =
      res.status === 429 ||
      (res.status === 403 && res.headers.get("x-ratelimit-remaining") === "0");
    if (rateLimited) {
      throw new GitHubError("GitHub rate limit reached. Please try again in a few minutes.", res.status, true);
    }
    if (res.status === 404) throw new GitHubError("Not found on GitHub.", 404);
    if (res.status === 422) throw new GitHubError("GitHub could not understand the search.", 422);
    throw new GitHubError(`GitHub error (${res.status}).`, res.status, res.status === 403);
  }
  return (await res.json()) as T;
}

/**
 * Fetch with the in-memory cache.
 * If GitHub fails (rate limit, network), return old cached data when we have it.
 */
export async function cachedGithub<T>(path: string, ttlMs: number): Promise<T> {
  const key = `gh:${path}`;
  const fresh = getCache<T>(key);
  if (fresh !== undefined) return fresh;
  try {
    const data = await githubFetch<T>(path);
    setCache(key, data, ttlMs);
    return data;
  } catch (err) {
    const stale = getStale<T>(key);
    if (stale !== undefined && err instanceof GitHubError && err.status !== 404) return stale;
    throw err;
  }
}

/** YYYY-MM-DD for N days ago, used in search queries. */
export function daysAgo(n: number) {
  const d = new Date(Date.now() - n * 24 * 60 * 60 * 1000);
  return d.toISOString().slice(0, 10);
}

// GitHub search needs quotes around languages like "C++" and "C#".
export function languageQualifier(lang: string) {
  return /[^a-zA-Z0-9-]/.test(lang) ? `language:"${lang}"` : `language:${lang.toLowerCase()}`;
}

export const BEGINNER_LABELS = `label:"good first issue","good-first-issue","beginner","easy","first-timers-only"`;

/**
 * GitHub GraphQL (needs GITHUB_TOKEN). Used only to count good first issues
 * for many repos in one request. Returns null if there is no token or it fails.
 */
export async function githubGraphQL<T>(query: string): Promise<T | null> {
  if (!process.env.GITHUB_TOKEN) return null;
  try {
    const res = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
        "Content-Type": "application/json",
        "User-Agent": "FirstCommit-App",
      },
      body: JSON.stringify({ query }),
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return null;
    const body = (await res.json()) as { data?: T };
    return body.data ?? null;
  } catch {
    return null;
  }
}
