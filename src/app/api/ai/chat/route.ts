// POST /api/ai/chat
// Body: { owner, repo, number, level, language, answerLanguage?, messages: [{ role: "user" | "model", text }] }
// The last message must be the student's question. We keep the last 6 earlier messages.

import { aiConfigured, generateText } from "@/lib/server/gemini";
import { getIssueDetail, validIssueParams } from "@/lib/server/issue";
import { cleanTopics, chatSystem } from "@/lib/server/prompts";
import { answerLanguage, languageName, toIssueLanguage } from "@/lib/issueLanguages";
import type { ChatMessage } from "@/lib/types";

export async function POST(req: Request) {
  let body: { owner?: string; repo?: string; number?: number | string; level?: number; language?: string; answerLanguage?: string; weakTopics?: unknown; messages?: ChatMessage[] };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "invalid" }, { status: 400 });
  }
  const owner = String(body.owner ?? "");
  const repo = String(body.repo ?? "");
  const number = String(body.number ?? "");
  if (!validIssueParams(owner, repo, number)) return Response.json({ error: "invalid" }, { status: 400 });

  const messages = (Array.isArray(body.messages) ? body.messages : [])
    .filter((m) => (m?.role === "user" || m?.role === "model") && typeof m.text === "string" && m.text.trim())
    .map((m) => ({ role: m.role, text: m.text.slice(0, 2000) }));
  const question = messages.at(-1);
  if (!question || question.role !== "user") return Response.json({ error: "invalid" }, { status: 400 });
  const history = messages.slice(0, -1).slice(-6);

  if (!aiConfigured()) {
    return Response.json({ error: "ai_unavailable", message: "AI isn't set up on this server yet." }, { status: 503 });
  }

  try {
    const detail = await getIssueDetail(owner, repo, Number(number));
    const level = Math.min(5, Math.max(1, Math.round(Number(body.level) || 1)));
    const reply = await generateText({
      system: chatSystem(detail, level, String(body.language ?? "").slice(0, 40), languageName(answerLanguage(toIssueLanguage(body.answerLanguage))), cleanTopics(body.weakTopics)),
      contents: [...history, question].map((m) => ({ role: m.role, parts: [{ text: m.text }] })),
      timeoutMs: 30000,
    });
    return Response.json({ reply });
  } catch {
    return Response.json(
      { error: "ai_failed", message: "The AI mentor is busy right now. Please try again in a moment." },
      { status: 503 },
    );
  }
}
