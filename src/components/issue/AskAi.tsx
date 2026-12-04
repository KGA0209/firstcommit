"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, Bot, MessagesSquare, RotateCw } from "lucide-react";
import { Markdown } from "@/components/Markdown";
import type { ChatMessage } from "@/lib/types";

const SUGGESTIONS = ["Where do I start?", "What does this error mean?", "How do I run the project?"];

export function AskAi({
  owner,
  repo,
  number,
  level,
  language,
}: {
  owner: string;
  repo: string;
  number: number;
  level: number;
  language: string;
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
        body: JSON.stringify({ owner, repo, number, level, language, messages: next.slice(-7) }),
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
      <header className="flex items-center gap-3 px-5 py-4 sm:px-6">
        <span className="grid size-8 place-items-center rounded-lg bg-accent/15 text-accent">
          <MessagesSquare className="size-4" />
        </span>
        <div>
          <h2 className="font-semibold">Stuck? Ask about this issue.</h2>
          <p className="text-xs text-muted">Your mentor gives hints and explanations, not the finished fix.</p>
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
                className="rounded-full border border-border bg-bg px-3 py-1.5 text-sm text-muted transition-colors hover:border-border-strong hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                {s}
              </button>
            ))}
          </div>
        )}

        {messages.map((m, i) =>
          m.role === "user" ? (
            <div key={i} className="flex justify-end">
              <p className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-accent/15 px-3.5 py-2 text-sm">{m.text}</p>
            </div>
          ) : (
            <div key={i} className="flex gap-2.5">
              <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full border border-border bg-bg text-primary">
                <Bot className="size-3.5" />
              </span>
              <div className="min-w-0 max-w-[90%] rounded-2xl rounded-tl-md border border-border bg-bg px-3.5 py-2.5">
                <Markdown className="!text-sm">{m.text}</Markdown>
              </div>
            </div>
          ),
        )}

        {sending && (
          <div className="flex gap-2.5">
            <span className="grid size-7 place-items-center rounded-full border border-border bg-bg text-primary">
              <Bot className="size-3.5" />
            </span>
            <span className="flex items-center gap-1 rounded-2xl border border-border bg-bg px-3.5 py-3" aria-label="Thinking">
              {[0, 1, 2].map((d) => (
                <span key={d} className="size-1.5 animate-bounce rounded-full bg-muted" style={{ animationDelay: `${d * 120}ms` }} />
              ))}
            </span>
          </div>
        )}

        {error && (
          <div className="flex items-center justify-between gap-3 rounded-lg border border-hard/30 bg-hard/10 px-3.5 py-2.5 text-sm">
            <span>{error}</span>
            <button type="button" onClick={retry} className="inline-flex shrink-0 items-center gap-1 text-accent hover:underline">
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
        className="flex items-end gap-2 border-t border-border p-3"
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
          className="max-h-32 min-h-10 flex-1 resize-none rounded-lg border border-border bg-bg px-3 py-2.5 text-sm outline-none placeholder:text-muted/70 focus:border-accent focus:ring-2 focus:ring-accent/30"
        />
        <button
          type="submit"
          disabled={!input.trim() || sending}
          aria-label="Send question"
          className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary text-primary-fg transition-all hover:brightness-110 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <ArrowUp className="size-4" />
        </button>
      </form>
    </div>
  );
}
