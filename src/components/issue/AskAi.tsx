"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, Bot, MessagesSquare, RotateCw } from "lucide-react";
import { Markdown } from "@/components/Markdown";
import { CursorDot } from "@/components/Logo";
import type { ChatMessage } from "@/lib/types";

const SUGGESTIONS = ["Where do I start?", "What does this error mean?", "How do I run the project?"];

export function AskAi({
  owner,
  repo,
  number,
  level,
  language,
  answerLanguage = "en",
  weakTopics = [],
}: {
  owner: string;
  repo: string;
  number: number;
  level: number;
  language: string;
  answerLanguage?: string; // "en" or the profile's issue language
  weakTopics?: string[]; // "needs practice" topics from the skill check, the AI goes slower on them
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Keep the newest message in view
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, sending]);

  async function send(text: string, history = messages) {
    const question = text.trim();
    if (!question || sending) return;
    const next: ChatMessage[] = [...history, { role: "user", text: question }];
    setMessages(next);
    setInput("");
    setError(null);
    setSending(true);
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        // the question + up to 6 earlier messages
        body: JSON.stringify({ owner, repo, number, level, language, answerLanguage, weakTopics, messages: next.slice(-7) }),
      });
      const body = await res.json();
      if (!res.ok || !body.reply) throw new Error(body.message ?? "The AI mentor is busy. Please try again.");
      setMessages([...next, { role: "model", text: body.reply }]);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSending(false);
    }
  }

  function retry() {
    const last = messages.at(-1);
    if (last?.role !== "user") return;
    send(last.text, messages.slice(0, -1));
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface">
      <header className="flex items-center gap-3 bg-ai-soft px-5 py-4 sm:px-6">
        <span className="grid size-8 place-items-center rounded-lg bg-surface text-ai-text">
          <MessagesSquare className="size-4" />
        </span>
        <div>
          <h2 className="font-mono text-[15px] font-extrabold tracking-[-0.3px]"><span className="text-ai-text">✦</span> Stuck? Ask about this issue.</h2>
          <p className="text-xs text-ink/80">Your mentor gives hints and explanations, not the finished fix.</p>
        </div>
      </header>

      <div ref={listRef} className="max-h-[420px] space-y-3 overflow-y-auto border-t border-border px-5 py-4 sm:px-6" aria-live="polite">
        {messages.length === 0 && (
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => send(s)}
                className="cursor-pointer rounded-full border-[1.5px] border-border bg-surface px-3 py-1.5 text-sm font-medium text-ink transition-colors hover:border-ink"
              >
                {s}
              </button>
            ))}
          </div>
        )}

        {messages.map((m, i) =>
          m.role === "user" ? (
            <div key={i} className="flex justify-end">
              <p className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-surface-2 px-3.5 py-2 text-sm">{m.text}</p>
            </div>
          ) : (
            <div key={i} className="flex gap-2.5">
              <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-ai-soft text-ai-text">
                <Bot className="size-3.5" />
              </span>
              <div className="min-w-0 max-w-[90%] rounded-2xl rounded-tl-md border border-ai/30 bg-ai-soft/60 px-3.5 py-2.5">
                <Markdown className="!text-sm">{m.text}</Markdown>
              </div>
            </div>
          ),
        )}

        {sending && (
          <div className="flex gap-2.5">
            <span className="grid size-7 place-items-center rounded-full bg-ai-soft text-ai-text">
              <Bot className="size-3.5" />
            </span>
            <span className="flex items-center gap-2 rounded-2xl border border-border bg-surface-2 px-3.5 py-2.5 text-sm text-muted" role="status">
              <CursorDot className="!bg-ai" /> Thinking…
            </span>
          </div>
        )}

        {error && (
          <div className="flex items-center justify-between gap-3 rounded-lg border border-transparent bg-hard-soft px-3.5 py-2.5 text-sm">
            <span>{error}</span>
            <button type="button" onClick={retry} className="inline-flex shrink-0 cursor-pointer items-center gap-1 font-medium text-brand-text hover:underline">
              <RotateCw className="size-3.5" /> Retry
            </button>
          </div>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="flex items-end gap-2 border-t border-border bg-surface-2 p-3"
      >
        <label htmlFor="ask-ai" className="sr-only">Ask a question about this issue</label>
        <textarea
          id="ask-ai"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send(input);
            }
          }}
          rows={1}
          maxLength={1500}
          placeholder="Ask anything about this issue…"
          className="max-h-32 min-h-10 flex-1 resize-none rounded-lg border border-border bg-surface px-3 py-2.5 text-sm outline-none placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/40"
        />
        <button
          type="submit"
          disabled={!input.trim() || sending}
          aria-label="Send question"
          className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-lg bg-brand text-brand-ink transition-opacity hover:opacity-90 disabled:pointer-events-none disabled:opacity-40"
        >
          <ArrowUp className="size-4" />
        </button>
      </form>
    </div>
  );
}
