// GET /api/issue?owner=&repo=&number=
// One issue + repo info + trimmed README + CONTRIBUTING (if present).

import { type NextRequest } from "next/server";
import { getIssueDetail, validIssueParams } from "@/lib/server/issue";
import { GitHubError } from "@/lib/server/github";

export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams;
  const owner = p.get("owner") ?? "";
  const repo = p.get("repo") ?? "";
  const number = p.get("number") ?? "";
  if (!validIssueParams(owner, repo, number)) {
    return Response.json({ error: "invalid", message: "That issue link doesn't look right." }, { status: 400 });
  }
  try {
    return Response.json(await getIssueDetail(owner, repo, Number(number)));
  } catch (err) {
    if (err instanceof GitHubError) {
      if (err.status === 404) {
        return Response.json({ error: "not_found", message: "We couldn't find this issue on GitHub." }, { status: 404 });
      }
      return Response.json(
        { error: err.rateLimited ? "rate_limited" : "github_error", message: err.message },
        { status: err.rateLimited ? 429 : 502 },
      );
    }
    return Response.json({ error: "unknown", message: "Something went wrong loading this issue." }, { status: 500 });
  }
}
