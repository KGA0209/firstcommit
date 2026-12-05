// GET /api/repo-health?owner=&repo=
// Real GitHub numbers for the Repo Friendliness Score (see src/lib/server/repo-health.ts).
// Always answers 200 with a RepoHealth object: unknown parts are null, never an error page.

import { type NextRequest } from "next/server";
import { getRepoHealth } from "@/lib/server/repo-health";

// GitHub owner and repo names: letters, numbers, ".", "-", "_"
const NAME = /^[A-Za-z0-9_.-]{1,100}$/;

export async function GET(req: NextRequest) {
  const owner = req.nextUrl.searchParams.get("owner") ?? "";
  const repo = req.nextUrl.searchParams.get("repo") ?? "";
  if (!NAME.test(owner) || !NAME.test(repo)) {
    return Response.json({ error: "invalid", message: "That repo name doesn't look right." }, { status: 400 });
  }
  return Response.json(await getRepoHealth(owner, repo));
}
