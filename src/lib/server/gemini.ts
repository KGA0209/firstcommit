// Gemini helper. Server-side only.
// - generateJSON(): asks Gemini for JSON that matches a schema (structured output)
// - generateText(): plain text answer (used by Ask AI)
//
// Why the long model list? On the free tier each model allows only ~20 requests
// per DAY, and the newest model is often "busy" (503). Every model has its own
// quota, so we try them one after another. A model that says "quota used up"
// is skipped until Google says it resets; a busy model is skipped for 30 seconds.
// Callers must always have a fallback for when this throws.

import { GoogleGenAI, type Content } from "@google/genai";

const DEFAULT_MODEL = "gemini-3.8-flash";

// "smart" = best answers first (explain, chat). "light" = cheap and fast first (difficulty badges).
// Checked on 2026-12-04 with this project's key. gemini-3.5-flash shares its quota with 3.6-flash, so it's not listed.
const MODELS = {
  smart: ["gemini-3.7-flash", "gemini-3.6-flash", "gemini-3-flash-preview", "gemini-3.5-flash-lite", "gemini-3.1-flash-lite", "gemini-flash-lite-latest"],
  light: ["gemini-3.1-flash-lite", "gemini-flash-lite-latest", "gemini-3.5-flash-lite", "gemini-3.6-flash", "gemini-3.7-flash"],
};
export type AiTask = keyof typeof MODELS;

let client: GoogleGenAI | null = null;

// model name -> time (ms) until which we skip it
const g = globalThis as unknown as { __fcBusyModels?: Map<string, number> };
const busyUntil = g.__fcBusyModels ?? (g.__fcBusyModels = new Map());

export function aiConfigured() {
  return Boolean(process.env.GEMINI_API_KEY);
}

function getClient() {
  if (!process.env.GEMINI_API_KEY) throw new Error("GEMINI_API_KEY is not set");
  // v1beta lists more models than v1
  if (!client) client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY, httpOptions: { apiVersion: "v1beta" } });
  return client;
}

function modelsToTry(task: AiTask) {
  const main = process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;
  const list = task === "smart" ? [main, ...MODELS.smart] : [...MODELS.light, main];
  const all = [...new Set(list)];
  const now = Date.now();
  const ready = all.filter((m) => (busyUntil.get(m) ?? 0) < now);
  if (ready.length > 0) return ready;
  // Everything is busy: try the two that will be free soonest anyway.
  return all.sort((a, b) => (busyUntil.get(a) ?? 0) - (busyUntil.get(b) ?? 0)).slice(0, 2);
}

function errorInfo(err: unknown) {
  const message = String((err as Error)?.message ?? "");
  let status = (err as { status?: number })?.status;
  if (typeof status !== "number") {
    const match = /"code":\s*(\d{3})/.exec(message);
    status = match ? Number(match[1]) : undefined;
  }
  // Google tells us when to retry, e.g. "retryDelay":"56355s"
  const delay = /"retryDelay":\s*"(\d+)s"/.exec(message);
  return { status, retryAfterMs: delay ? Number(delay[1]) * 1000 : undefined };
}

async function callGemini(opts: {
  task: AiTask;
  system: string;
  contents: string | Content[];
  json?: object; // JSON schema; when set, the answer is JSON
  timeoutMs: number; // total time budget for all attempts
}): Promise<string> {
  const ai = getClient();
  const deadline = Date.now() + opts.timeoutMs;
  let lastError: unknown;
  for (const model of modelsToTry(opts.task)) {
    const remaining = deadline - Date.now();
    if (remaining < 2000) break;
    try {
      const res = await ai.models.generateContent({
        model,
        contents: opts.contents,
        config: {
          systemInstruction: opts.system,
          temperature: 0.4,
          // one slow model must not use the whole budget
          abortSignal: AbortSignal.timeout(Math.min(remaining, 18000)),
          ...(opts.json ? { responseMimeType: "application/json", responseJsonSchema: opts.json } : {}),
        },
      });
      const text = res.text?.trim();
      if (!text) throw new Error("Empty answer from Gemini");
      return text;
    } catch (err) {
      lastError = err;
      const { status, retryAfterMs } = errorInfo(err);
      let skipMs = 30_000; // busy (503), slow or network problem
      if (status === 404) skipMs = 24 * 60 * 60 * 1000; // model not available for this key
      else if (status === 429) skipMs = Math.min(retryAfterMs ?? 60_000, 24 * 60 * 60 * 1000); // quota used up
      else if (status === 400 || status === 401 || status === 403) throw err; // bad key or request: other models won't help
      busyUntil.set(model, Date.now() + skipMs);
      console.warn(`[gemini] ${model} failed (${status ?? "timeout/network"}), skipping it for ${Math.round(skipMs / 1000)}s`);
    }
  }
  throw lastError instanceof Error ? lastError : new Error("Gemini request failed");
}

export async function generateJSON<T>(opts: {
  task?: AiTask;
  system: string;
  prompt: string;
  schema: object;
  timeoutMs?: number;
}): Promise<T> {
  const text = await callGemini({
    task: opts.task ?? "smart",
    system: opts.system,
    contents: opts.prompt,
    json: opts.schema,
    timeoutMs: opts.timeoutMs ?? 30000,
  });
  // Structured output should be pure JSON, but strip ``` fences just in case.
  const cleaned = text.replace(/^```(?:json)?\s*/i, "").replace(/```$/, "").trim();
  return JSON.parse(cleaned) as T;
}

export async function generateText(opts: {
  task?: AiTask;
  system: string;
  contents: Content[];
  timeoutMs?: number;
}): Promise<string> {
  return callGemini({
    task: opts.task ?? "smart",
    system: opts.system,
    contents: opts.contents,
    timeoutMs: opts.timeoutMs ?? 30000,
  });
}

/** Cut long text so prompts stay small. */
export function trim(text: string | null | undefined, max: number) {
  if (!text) return "";
  return text.length > max ? `${text.slice(0, max)}\n…(cut)` : text;
}
