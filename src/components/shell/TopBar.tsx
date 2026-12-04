"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Menu, Search, X } from "lucide-react";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Avatar, buttonClass, Kbd, LevelChip } from "@/components/ui";
import { useProfile } from "@/lib/profile";
import { openPalette } from "./nav";

/** App top bar (56px): logo · search (⌘K) · Light|Dark · avatar + name + level chip. */
export function TopBar() {
  const profile = useProfile();
  const main = profile?.languages[0];
  const [menuOpen, setMenuOpen] = useState(false);
  const [pulse, setPulse] = useState(0);
  const menuRef = useRef<HTMLDivElement>(null);

  // Level chip pulses after a level-up (celebrate() in lib/profile.ts)
  useEffect(() => {
    const onCelebrate = () => setPulse(Date.now());
    window.addEventListener("fc-celebrate", onCelebrate);
    return () => window.removeEventListener("fc-celebrate", onCelebrate);
  }, []);

  // Close the phone menu on outside click / Escape
  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: PointerEvent) => !menuRef.current?.contains(e.target as Node) && setMenuOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40 flex h-14 items-center gap-3.5 border-b border-border bg-surface px-4">
      <Logo size={24} href={profile ? "/home" : "/"} />

      {/* Search: opens the command palette */}
      <button
        type="button"
        onClick={() => openPalette("search")}
        className="ml-2 hidden h-9 max-w-[460px] flex-1 cursor-pointer items-center justify-between gap-2 rounded-lg border border-border bg-bg px-2.5 text-[13px] text-muted transition-colors hover:border-ink min-[760px]:flex"
      >
        <span className="flex items-center gap-2">
          <Search className="size-4" /> Search issues, repos, terms…
        </span>
        <Kbd>⌘K</Kbd>
      </button>

      <div className="ml-auto flex items-center gap-2.5">
        <ThemeToggle className="hidden min-[760px]:flex" />

        {profile === undefined ? (
          <span className="h-8 w-28" />
        ) : profile ? (
          <Link href="/profile" className="flex items-center gap-2 rounded-lg py-1 pl-1 pr-1.5 text-[13px] font-semibold hover:bg-surface-2" aria-label={`Your profile${main ? `, ${main.name} level ${main.level}` : ""}`}>
            <Avatar name={profile.name} src={profile.avatarUrl} size={28} />
            <span className="hidden max-w-[9rem] truncate sm:inline">{profile.name.split(" ")[0]}</span>
            {main && <LevelChip key={pulse} level={main.level} className={pulse ? "fc-pulse" : ""} />}
          </Link>
        ) : (
          <Link href="/onboarding" className={buttonClass("primary", "sm")}>
            Get started
          </Link>
        )}

        {/* Phones: search + mode toggle live in this menu */}
        <div ref={menuRef} className="relative min-[760px]:hidden">
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            className="grid size-9 cursor-pointer place-items-center rounded-lg text-muted hover:bg-surface-2 hover:text-ink"
          >
            {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
          {menuOpen && (
            <div className="absolute right-0 top-11 z-50 w-60 rounded-xl border border-border bg-surface p-2 shadow-lg">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  openPalette("search");
                }}
                className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-ink hover:bg-surface-2"
              >
                <Search className="size-4 text-muted" /> Search issues, repos, terms
              </button>
              <div className="mt-1 flex items-center justify-between border-t border-border px-3 pb-1 pt-3">
                <span className="text-sm text-muted">Mode</span>
                <ThemeToggle />
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
