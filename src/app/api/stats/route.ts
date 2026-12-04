// GET /api/stats
// Number of open, free-to-take beginner issues on GitHub (for the landing page strip).

import { connection } from "next/server";
import { BEGINNER_LABELS, cachedGithub, daysAgo } from "@/lib/server/github";
import { TTL } from "@/lib/server/cache";

export async function GET() {
  await connection(); // always run at request time, never at build time
  const q = encodeURIComponent(
    ["is:issue", "is:open", "no:assignee", "-linked:pr", "archived:false", BEGINNER_LABELS, `updated:>${daysAgo(90)}`].join(" "),
  );
  try {
    const data = await cachedGithub<{ total_count: number }>(`/search/issues?q=${q}&per_page=1`, TTL.search);
    return Response.json({ totalCount: data.total_count });
  } catch {
    return Response.json({ error: "unavailable" }, { status: 503 });
  }
}
