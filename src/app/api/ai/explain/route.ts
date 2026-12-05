// POST /api/ai/explain
// Body: { owner, repo, number, level, language, answerLanguage?, regenerate? }
// answerLanguage: "en" (default) or the profile's issue language, e.g. "hi". The issue itself can be in any language.
// The server loads the issue itself (issue, comments, README, CONTRIBUTING)
// and asks Gemini for a structured explanation.
// Order of fallbacks: AI → saved explanation (demo dataset) → basic guide.

import { aiConfigured, generateJSON } from "@/lib/server/gemini";
import { getCache, setCache, TTL } from "@/lib/server/cache";
import { getIssueDetail, validIssueParams } from "@/lib/server/issue";
import { cleanTopics, EXPLAIN_SCHEMA, explainSystem, issueContext } from "@/lib/server/prompts";
import { basicExplanation } from "@/lib/server/basic-explain";
import { answerLanguage, languageName, toIssueLanguage } from "@/lib/issueLanguages";
import type { ExplainResponse, Explanation } from "@/lib/types";
import savedExplanations from "@/data/fallback-explanations.json";

const SAVED = savedExplanations as Record<string, Explanation>;

function clean(e: Explanation): Explanation {
  const list = (v: unknown, max: number) =>
    (Array.isArray(v) ? v : []).map(String).filter(Boolean).slice(0, max);
  return {
    summary: String(e.summary ?? "").trim(),
    whatToDo: list(e.whatToDo, 6),
    likelyFiles: list(e.likelyFiles, 6),
    conceptsToKnow: (Array.isArray(e.conceptsToKnow) ? e.conceptsToKnow : [])
      .filter((c) => c && c.name)
      .slice(0, 4)
      .map((c) => ({ name: String(c.name), why: String(c.why ?? "") })),
    setupSteps: list(e.setupSteps, 8),
    questionsForMaintainer: list(e.questionsForMaintainer, 2),
  };
}

export async function POST(req: Request) {
  let body: { owner?: string; repo?: string; number?: number | string; level?: number; language?: string; answerLanguage?: string; weakTopics?: unknown; regenerate?: boolean };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "invalid" }, { status: 400 });
  }
  const owner = String(body.owner ?? "");
  const repo = String(body.repo ?? "");
  const number = String(body.number ?? "");
  if (!validIssueParams(owner, repo, number)) return Response.json({ error: "invalid" }, { status: 400 });
  const level = Math.min(5, Math.max(1, Math.round(Number(body.level) || 1)));
  const language = String(body.language ?? "").slice(0, 40);
  const answerIn = answerLanguage(toIssueLanguage(body.answerLanguage));
  const key = `${owner}/${repo}#${number}`;
  const weak = cleanTopics(body.weakTopics); // topics the student's skill check marked "needs practice"
  const cacheKey = `ai:explain:${key.toLowerCase()}:${level}:${answerIn}${weak.length ? `:${weak.join("|").toLowerCase()}` : ""}`;

  if (!body.regenerate) {
    const cached = getCache<ExplainResponse>(cacheKey);
    if (cached) return Response.json(cached);
  }

  let detail;
  try {
    detail = await getIssueDetail(owner, repo, Number(number));
  } catch {
    const saved = SAVED[key];
    if (saved) return Response.json({ explanation: saved, source: "saved", note: "Showing a saved explanation." });
    return Response.json({ error: "issue_unavailable", message: "We couldn't load this issue right now." }, { status: 502 });
  }

  if (aiConfigured()) {
    try {
      const explanation = await generateJSON<Explanation>({
        system: explainSystem(level, language, languageName(answerIn), weak),
        prompt: issueContext(detail),
        schema: EXPLAIN_SCHEMA,
        // If we already have a good saved explanation, don't make the student wait long for AI
        timeoutMs: SAVED[key] ? 10000 : 30000,
      });
      const result: ExplainResponse = { explanation: clean(explanation), source: "ai" };
      if (result.explanation.summary) {
        setCache(cacheKey, result, TTL.ai);
        return Response.json(result);
      }
    } catch {
      // fall through to the fallbacks below
    }
  }

  const saved = SAVED[key];
  if (saved) {
    return Response.json({
      explanation: saved,
      source: "saved",
      note: "AI is busy, so this is a saved explanation.",
      aiBusy: aiConfigured(),
    } satisfies ExplainResponse);
  }
  return Response.json({
    explanation: basicExplanation(detail),
    source: "basic",
    note: "AI is busy right now, so this is a simple guide. Try Regenerate in a minute.",
    aiBusy: aiConfigured(),
  } satisfies ExplainResponse);
}
