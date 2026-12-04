"use client";

// ⌘K / Ctrl+K command palette + keyboard shortcuts.
//   ⌘K, Ctrl+K or /  open the palette (go to a page, find issues, repos and terms, switch mode)
//   g h / g i / g p / g j / g l   go to Home / Issues / Projects / Journey / Learn
//   ?                show the shortcut list
// Shortcuts are ignored while typing in a text field.

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { BookOpen, CircleDot, CornerDownLeft, FolderGit2, SunMoon, UserRound } from "lucide-react";
import { Kbd } from "@/components/ui";
import { GLOSSARY } from "@/lib/glossary";
import { useSavedIssues } from "@/lib/profile";
import { useFeedSnapshot } from "@/lib/feedStore";
import { toggleTheme } from "@/lib/theme";
import { NAV } from "./nav";

type Mode = "search" | "shortcuts";

interface Item {
  id: string;
  group: string;
  label: string;
  hint?: string;
  icon: React.ComponentType<{ className?: string }>;
  run: () => void;
}

const SHORTCUTS: [string[], string][] = [
  [["⌘", "K"], "Open the command palette"],
  [["/"], "Search"],
  [["g", "h"], "Go to Home"],
  [["g", "i"], "Go to Issues"],
  [["g", "p"], "Go to Projects"],
  [["g", "j"], "Go to Journey"],
  [["g", "l"], "Go to Learn"],
  [["?"], "Show this list"],
  [["Esc"], "Close"],
];

function isTyping(el: EventTarget | null) {
  const t = el as HTMLElement | null;
  if (!t) return false;
  return t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName);
}

function issueHref(key: string) {
  const m = /^([^/]+)\/([^#]+)#(\d+)$/.exec(key);
  return m ? `/issues/${m[1]}/${m[2]}/${m[3]}` : "/issues";
}

export function CommandPalette() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode | null>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const saved = useSavedIssues();
  const feed = useFeedSnapshot();

  function open(m: Mode) {
    setQuery("");
    setActive(0);
    setMode(m);
  }
  const close = () => setMode(null);

  // Global keys
  useEffect(() => {
    let gPressed = 0;
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (mode) close();
        else open("search");
        return;
      }
      if (mode || isTyping(e.target) || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "/") {
        e.preventDefault();
        open("search");
      } else if (e.key === "?") {
        e.preventDefault();
        open("shortcuts");
      } else if (e.key === "g") {
        gPressed = Date.now();
      } else if (Date.now() - gPressed < 1200) {
        const item = NAV.find((n) => n.key === e.key.toLowerCase());
        gPressed = 0;
        if (item) {
          e.preventDefault();
          router.push(item.href);
        }
      }
    };
    const onOpen = (e: Event) => open(((e as CustomEvent<Mode>).detail as Mode) ?? "search");
    window.addEventListener("keydown", onKey);
    window.addEventListener("fc-palette", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("fc-palette", onOpen);
    };
  }, [mode, router]);

  // Focus the input when it opens
  useEffect(() => {
    if (mode === "search") requestAnimationFrame(() => inputRef.current?.focus());
  }, [mode]);

  const items = useMemo<Item[]>(() => {
    const go = (href: string) => () => {
      close();
      router.push(href);
    };
    const pages: Item[] = [
      ...NAV.map((n) => ({ id: n.href, group: "Go to", label: n.label, hint: `g ${n.key}`, icon: n.icon, run: go(n.href) })),
      { id: "/profile", group: "Go to", label: "Skill Profile", icon: UserRound, run: go("/profile") },
      {
        id: "theme",
        group: "Actions",
        label: "Switch light / dark mode",
        icon: SunMoon,
        run: () => {
          toggleTheme();
          close();
        },
      },
    ];
    const issues: Item[] = [];
    const seen = new Set<string>();
    for (const s of saved ?? []) {
      seen.add(s.key);
      issues.push({ id: s.key, group: "Issues", label: s.title, hint: s.repo, icon: CircleDot, run: go(issueHref(s.key)) });
    }
    for (const i of feed.issues) {
      if (seen.has(i.key)) continue;
      seen.add(i.key);
      issues.push({ id: i.key, group: "Issues", label: i.title, hint: `${i.owner}/${i.repo}`, icon: CircleDot, run: go(issueHref(i.key)) });
    }
    const repoNames = [...new Set([...(saved ?? []).map((s) => s.repo), ...feed.issues.map((i) => `${i.owner}/${i.repo}`)])];
    const repos: Item[] = repoNames.map((r) => ({
      id: `repo:${r}`,
      group: "Repos",
      label: r,
      hint: "beginner issues",
      icon: FolderGit2,
      run: go(`/issues?repo=${encodeURIComponent(r)}`),
    }));
    const terms: Item[] = GLOSSARY.map((t) => ({
      id: `term:${t.id}`,
      group: "Terms",
      label: t.term,
      hint: t.meaning,
      icon: BookOpen,
      run: go(`/learn#${t.id}`),
    }));
    return [...pages, ...issues, ...repos, ...terms];
  }, [saved, feed, router]);

  const q = query.trim().toLowerCase();
  const results = useMemo(() => {
    if (!q) return items.filter((i) => i.group === "Go to" || i.group === "Actions" || i.group === "Issues").slice(0, 12);
    const words = q.split(/\s+/);
    return items
      .filter((i) => words.every((w) => `${i.label} ${i.group === "Terms" ? "" : i.hint ?? ""}`.toLowerCase().includes(w)))
      .slice(0, 20);
  }, [items, q]);

  // Keep the highlighted row in view
  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  if (!mode) return null;

  function onInputKey(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(results.length - 1, a + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      results[active]?.run();
    } else if (e.key === "Escape") {
      close();
    }
  }

  let lastGroup = "";

  return (
    <div className="fixed inset-0 z-[90] flex items-start justify-center px-4 pt-[12vh]" role="presentation">
      <div className="absolute inset-0 bg-outline/40" onClick={close} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={mode === "search" ? "Command palette" : "Keyboard shortcuts"}
        className="animate-page relative w-full max-w-xl overflow-hidden rounded-xl border border-border bg-surface shadow-lg"
        onKeyDown={(e) => e.key === "Escape" && close()}
      >
        {mode === "search" ? (
          <>
            <div className="flex items-center gap-2 border-b border-border px-4">
              <span className="font-mono text-sm font-bold text-brand-text" aria-hidden="true">›</span>
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActive(0);
                }}
                onKeyDown={onInputKey}
                placeholder="Search issues, repos, terms…"
                aria-label="Search issues, repos, terms"
                role="combobox"
                aria-expanded="true"
                aria-controls="palette-results"
                aria-activedescendant={results[active] ? `palette-${active}` : undefined}
                className="h-12 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-muted"
              />
              <Kbd>Esc</Kbd>
            </div>
            <ul ref={listRef} id="palette-results" role="listbox" className="max-h-[55vh] overflow-y-auto p-2">
              {results.length === 0 && <li className="px-3 py-8 text-center text-sm text-muted">Nothing found for “{query}”.</li>}
              {results.map((item, i) => {
                const header = item.group !== lastGroup ? item.group : null;
                lastGroup = item.group;
                return (
                  <li key={item.id} role="presentation">
                    {header && <p className="fc-label px-3 pb-1 pt-2.5 !text-[10.5px]">{header}</p>}
                    <button
                      type="button"
                      id={`palette-${i}`}
                      data-index={i}
                      role="option"
                      aria-selected={i === active}
                      onMouseMove={() => setActive(i)}
                      onClick={item.run}
                      className={`flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-left text-sm ${
                        i === active ? "bg-surface-2 text-ink" : "text-ink"
                      }`}
                    >
                      <item.icon className="size-4 shrink-0 text-muted" />
                      <span className="min-w-0 flex-1 truncate">{item.label}</span>
                      {item.hint && <span className="max-w-[45%] truncate text-xs text-muted">{item.hint}</span>}
                      {i === active && <CornerDownLeft className="size-3.5 shrink-0 text-muted" />}
                    </button>
                  </li>
                );
              })}
            </ul>
            <p className="flex items-center gap-3 border-t border-border bg-surface-2 px-4 py-2 text-xs text-muted">
              <span className="flex items-center gap-1"><Kbd>↑</Kbd><Kbd>↓</Kbd> move</span>
              <span className="flex items-center gap-1"><Kbd>↵</Kbd> open</span>
              <button type="button" onClick={() => open("shortcuts")} className="ml-auto flex cursor-pointer items-center gap-1 hover:text-ink">
                <Kbd>?</Kbd> all shortcuts
              </button>
            </p>
          </>
        ) : (
          <div className="p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="fc-label">Keyboard shortcuts</h2>
              <Kbd>Esc</Kbd>
            </div>
            <ul className="divide-y divide-border">
              {SHORTCUTS.map(([keys, label]) => (
                <li key={label} className="flex items-center justify-between py-2 text-sm">
                  <span>{label}</span>
                  <span className="flex gap-1">
                    {keys.map((k) => (
                      <Kbd key={k}>{k}</Kbd>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-muted">On Windows and Linux use Ctrl instead of ⌘.</p>
            <button
              type="button"
              autoFocus
              onClick={close}
              className="mt-4 w-full cursor-pointer rounded-lg border-[1.5px] border-border py-2 text-sm font-semibold hover:border-ink"
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
