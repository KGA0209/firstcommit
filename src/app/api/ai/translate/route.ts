// POST /api/ai/translate
// Body: { owner, repo, number }
// Translates an issue's title and body into English with Gemini.
// The server loads the issue itself. Results are cached for 24 hours per issue.

import { aiConfigured, generateJSON, trim } from "@/lib/server/gemini";
import { getCache, setCache, TTL } from "@/lib/server/cache";
import { getIssueDetail, validIssueParams } from "@/lib/server/issue";
import { TRANSLATE_SCHEMA, TRANSLATE_SYSTEM } from "@/lib/server/prompts";
import type { TranslateResponse } from "@/lib/types";

export async function POST(req: Request) {
  let body: { owner?: string; repo?: string; number?: number | string };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "invalid" }, { status: 400 });
  }
  const owner = String(body.owner ?? "");
  const repo = String(body.repo ?? "");
  const number = String(body.number ?? "");
  if (!validIssueParams(owner, repo, number)) return Response.json({ error: "invalid" }, { status: 400 });

  const cacheKey = `ai:translate:${owner}/${repo}#${number}`.toLowerCase();
  const cached = getCache<TranslateResponse>(cacheKey);
  if (cached) return Response.json(cached);

  if (!aiConfigured()) {
    return Response.json({ error: "ai_unavailable", message: "AI isn't set up on this server, so we can't translate." }, { status: 503 });
  }

  try {
    const detail = await getIssueDetail(owner, repo, Number(number));
    const result = await generateJSON<{ title: string; body: string }>({
      system: TRANSLATE_SYSTEM,
      prompt: `TITLE:\n${detail.title}\n\nBODY:\n${trim(detail.body, 6000) || "(empty)"}`,
      schema: TRANSLATE_SCHEMA,
      timeoutMs: 30000,
    });
    const translation: TranslateResponse = {
      title: String(result.title ?? "").trim() || detail.title,
      body: String(result.body ?? "").trim(),
      from: detail.lang,
    };
    setCache(cacheKey, translation, TTL.ai);
    return Response.json(translation);
  } catch {
    return Response.json(
      { error: "ai_failed", message: "Translation isn't available right now. Please try again in a moment." },
      { status: 503 },
    );
  }
}
