// Gemini helper. Server-side only.
// - generateJSON(): asks Gemini for JSON that matches a schema (structured output)
// - generateText(): plain text answer (used by Ask AI)
// If the main model is busy or slow, we try a backup model before giving up.
// Callers must always have a fallback for when this throws.

import { GoogleGenAI, type Content } from "@google/genai";

const DEFAULT_MODEL = "gemini-3.8-flash";
// Backups if the main model is overloaded (503), rate-limited (429) or too slow.
// (Checked on 2026-12-04: the "-latest" aliases are not available on this API.)
const BACKUP_MODELS = ["gemini-3.5-flash", "gemini-3.5-flash-lite"];

let client: GoogleGenAI | null = null;

// When a model says it's busy, skip it for a while so students don't wait on it again.
const g = globalThis as unknown as { __fcBusyModels?: Map<string, number> };
const busyUntil = g.__fcBusyModels ?? (g.__fcBusyModels = new Map());

export function aiConfigured() {
  return Boolean(process.env.GEMINI_API_KEY);
}

function getClient() {
  if (!process.env.GEMINI_API_KEY) throw new Error("GEMINI_API_KEY is not set");
  if (!client) client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  return client;
}

function modelsToTry() {
  const main = process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;
  const all = [main, ...BACKUP_MODELS.filter((m) => m !== main)];
  const now = Date.now();
  const ready = all.filter((m) => (busyUntil.get(m) ?? 0) < now);
  return ready.length > 0 ? ready : all; // if all are "busy", try them anyway
}

function errorStatus(err: unknown): number | undefined {
  const status = (err as { status?: number })?.status;
  if (typeof status === "number") return status;
  const match = /"code":\s*(\d{3})/.exec(String((err as Error)?.message ?? ""));
  return match ? Number(match[1]) : undefined;
}

async function callGemini(opts: {
  system: string;
  contents: string | Content[];
  json?: object; // JSON schema; when set, the answer is JSON
  timeoutMs: number; // total time budget for all attempts
  maxAttempts: number;
}): Promise<string> {
  const ai = getClient();
  const deadline = Date.now() + opts.timeoutMs;
  let lastError: unknown;
  for (const model of modelsToTry().slice(0, opts.maxAttempts)) {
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
          abortSignal: AbortSignal.timeout(Math.min(remaining, Math.max(8000, opts.timeoutMs * 0.6))),
          ...(opts.json ? { responseMimeType: "application/json", responseJsonSchema: opts.json } : {}),
        },
      });
      const text = res.text?.trim();
      if (!text) throw new Error("Empty answer from Gemini");
      return text;
    } catch (err) {
      lastError = err;
      const status = errorStatus(err);
      // Busy / rate-limited / timed out: skip this model for 5 minutes. Missing model: skip for 1 hour.
      if (status === 404) busyUntil.set(model, Date.now() + 60 * 60 * 1000);
      else if (status === undefined || status === 429 || status >= 500) busyUntil.set(model, Date.now() + 5 * 60 * 1000);
      console.warn(`[gemini] ${model} failed (${status ?? "timeout/network"}), trying next model`);
    }
  }
  throw lastError instanceof Error ? lastError : new Error("Gemini request failed");
}

export async function generateJSON<T>(opts: {
  system: string;
  prompt: string;
  schema: object;
  timeoutMs?: number;
  maxAttempts?: number;
}): Promise<T> {
  const text = await callGemini({
    system: opts.system,
    contents: opts.prompt,
    json: opts.schema,
    timeoutMs: opts.timeoutMs ?? 25000,
    maxAttempts: opts.maxAttempts ?? 3,
  });
  // Structured output should be pure JSON, but strip ``` fences just in case.
  const cleaned = text.replace(/^```(?:json)?\s*/i, "").replace(/```$/, "").trim();
  return JSON.parse(cleaned) as T;
}

export async function generateText(opts: {
  system: string;
  contents: Content[];
  timeoutMs?: number;
  maxAttempts?: number;
}): Promise<string> {
  return callGemini({
    system: opts.system,
    contents: opts.contents,
    timeoutMs: opts.timeoutMs ?? 25000,
    maxAttempts: opts.maxAttempts ?? 3,
  });
}

/** Cut long text so prompts stay small. */
export function trim(text: string | null | undefined, max: number) {
  if (!text) return "";
  return text.length > max ? `${text.slice(0, max)}\n…(cut)` : text;
}
