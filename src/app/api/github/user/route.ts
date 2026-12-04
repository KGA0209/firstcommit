// GET /api/github/user?username=octocat
// Returns the public profile + top languages (repo count per language, top 5).

import { type NextRequest } from "next/server";
import { cachedGithub, GitHubError } from "@/lib/server/github";
import { TTL } from "@/lib/server/cache";
import type { GithubUserResponse } from "@/lib/types";

interface GhUser {
  login: string;
  name: string | null;
  avatar_url: string;
  public_repos: number;
}
interface GhRepo {
  language: string | null;
  fork: boolean;
}

export async function GET(req: NextRequest) {
  const username = req.nextUrl.searchParams.get("username")?.trim() ?? "";
  if (!/^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,38})$/.test(username)) {
    return Response.json({ error: "invalid", message: "That doesn't look like a GitHub username." }, { status: 400 });
  }

  try {
    const user = await cachedGithub<GhUser>(`/users/${username}`, TTL.repo);
    const repos = await cachedGithub<GhRepo[]>(
      `/users/${username}/repos?per_page=100&sort=pushed&type=owner`,
      TTL.repo,
    );

    // Count how many of their own (non-fork) repos use each language
    const counts = new Map<string, number>();
    for (const repo of repos) {
      if (repo.fork || !repo.language) continue;
      counts.set(repo.language, (counts.get(repo.language) ?? 0) + 1);
    }
    const languages = [...counts.entries()]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const body: GithubUserResponse = {
      login: user.login,
      name: user.name,
      avatarUrl: user.avatar_url,
      publicRepos: user.public_repos,
      languages,
    };
    return Response.json(body);
  } catch (err) {
    if (err instanceof GitHubError) {
      if (err.status === 404) {
        return Response.json({ error: "not_found", message: "We couldn't find that GitHub user." }, { status: 404 });
      }
      return Response.json(
        { error: err.rateLimited ? "rate_limited" : "github_error", message: err.message },
        { status: err.rateLimited ? 429 : 502 },
      );
    }
    return Response.json({ error: "unknown", message: "Something went wrong." }, { status: 500 });
  }
}
