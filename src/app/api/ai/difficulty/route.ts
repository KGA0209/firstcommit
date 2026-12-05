// POST /api/ai/difficulty
// Body: { level: number, weakTopics?: string[], issues: [{ id, title, body, labels: string[], language }] }  (max 10)
// weakTopics: topics the student's skill check marked "needs practice" (max 4)
// Returns: { results: [{ id, difficulty, reason, skills, estimatedHours }] }
// Results are cached per issue + level for 24 hours. If AI fails we return 503
// and the browser keeps the simple estimated badge.

import { aiConfigured, generateJSON, trim } from "@/lib/server/gemini";
import { getCache, setCache, TTL } from "@/lib/server/cache";
import { cleanTopics, DIFFICULTY_SCHEMA, DIFFICULTY_SYSTEM } from "@/lib/server/prompts";

interface InIssue {
  id: number;
  title: string;
  body?: string;
  labels?: string[];
  language?: string | null;
}
interface Rating {
  id: number;
  difficulty: "Easy" | "Medium" | "Hard";
  reason: string;
  skills: string[];
  estimatedHours: number;
}

export async function POST(req: Request) {
  let body: { level?: number; weakTopics?: unknown; issues?: InIssue[] };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "invalid" }, { status: 400 });
  }
  const level = Math.min(5, Math.max(1, Math.round(Number(body.level) || 1)));
  const weak = cleanTopics(body.weakTopics);
  // Same rating for everyone at this level unless they have weak topics
  const keyFor = (id: number) => `ai:diff:${id}:${level}${weak.length ? `:${weak.join("|").toLowerCase()}` : ""}`;
  const issues = (Array.isArray(body.issues) ? body.issues : [])
    .filter((i) => typeof i?.id === "number" && typeof i?.title === "string")
    .slice(0, 10);
  if (issues.length === 0) return Response.json({ results: [] });

  // Use cached ratings where we have them
  const results: Rating[] = [];
  const todo: InIssue[] = [];
  for (const issue of issues) {
    const cached = getCache<Rating>(keyFor(issue.id));
    if (cached) results.push(cached);
    else todo.push(issue);
  }
  if (todo.length === 0) return Response.json({ results });
  if (!aiConfigured()) return Response.json({ error: "ai_unavailable", results }, { status: 503 });

  const weakLine = weak.length ? `\nTopics this student still finds hard (from their skill check): ${weak.join(", ")}. Issues that need these are a bit harder for them; mention it in reason when it matters.` : "";
  const prompt = `Student level: ${level}/5${weakLine}\n\nIssues:\n${todo
    .map(
      (i) =>
        `---\nid: ${i.id}\nrepo language: ${i.language ?? "unknown"}\ntitle: ${trim(i.title, 200)}\nlabels: ${(i.labels ?? []).slice(0, 8).join(", ")}\nbody: ${trim(i.body, 1500) || "(empty)"}`,
    )
    .join("\n")}`;

  try {
    const ratings = await generateJSON<Rating[]>({
      system: DIFFICULTY_SYSTEM,
      prompt,
      schema: DIFFICULTY_SCHEMA,
      task: "light",
      timeoutMs: 30000,
    });
    const wanted = new Set(todo.map((i) => i.id));
    for (const r of Array.isArray(ratings) ? ratings : []) {
      if (!wanted.has(r.id) || !["Easy", "Medium", "Hard"].includes(r.difficulty)) continue;
      const clean: Rating = {
        id: r.id,
        difficulty: r.difficulty,
        reason: String(r.reason ?? "").split(/\s+/).slice(0, 24).join(" "),
        skills: (Array.isArray(r.skills) ? r.skills : []).slice(0, 4).map(String),
        estimatedHours: Math.min(40, Math.max(1, Math.round(Number(r.estimatedHours) || 2))),
      };
      setCache(keyFor(r.id), clean, TTL.ai);
      results.push(clean);
    }
    return Response.json({ results });
  } catch {
    return Response.json({ error: "ai_failed", results }, { status: 503 });
  }
}
