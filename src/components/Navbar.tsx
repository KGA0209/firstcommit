"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";
import { Avatar, buttonClass } from "./ui";
import { useProfile } from "@/lib/profile";

const LINKS = [
  { href: "/issues", label: "Issues" },
  { href: "/projects", label: "Projects" },
  { href: "/journey", label: "Journey" },
  { href: "/glossary", label: "Glossary" },
];

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-bg/80 backdrop-blur-md supports-[backdrop-filter]:bg-bg/70">
      <nav aria-label="Main" className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 sm:px-6">
        {children}
      </nav>
    </header>
  );
}

// Shown while the real navbar loads (keeps the layout from jumping).
export function NavbarFallback() {
  return (
    <Shell>
      <Logo />
    </Shell>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const profile = useProfile();
  const [openFor, setOpenFor] = useState<string | null>(null);
  // The mobile menu closes itself when the page changes
  const open = openFor === pathname;

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");
  const main = profile?.languages[0];

  return (
    <Shell>
      <Logo />

      {/* Desktop links */}
      <ul className="hidden items-center gap-1 md:flex">
        {LINKS.map((l) => (
          <li key={l.href}>
            <Link
              href={l.href}
              aria-current={isActive(l.href) ? "page" : undefined}
              className={`relative rounded-md px-3 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                isActive(l.href) ? "text-fg" : "text-muted hover:text-fg"
              }`}
            >
              {l.label}
              {isActive(l.href) && (
                <span className="absolute inset-x-3 -bottom-[13px] h-0.5 rounded-full bg-primary" />
              )}
            </Link>
          </li>
        ))}
      </ul>

      <div className="ml-auto flex items-center gap-2">
        <ThemeToggle />

        {/* Profile chip or Get started */}
        {profile === undefined ? (
          <span className="hidden h-9 w-24 sm:block" />
        ) : profile ? (
          <Link
            href="/profile"
            className="hidden items-center gap-2 rounded-full border border-border bg-surface py-1 pl-1 pr-3 text-sm transition-colors hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:flex"
          >
            <Avatar name={profile.name} src={profile.avatarUrl} size={28} />
            <span className="max-w-[8rem] truncate">{profile.name.split(" ")[0]}</span>
            {main && (
              <span className="rounded-full bg-primary/15 px-1.5 py-0.5 font-mono text-[11px] text-primary">
                Lv {main.level}
              </span>
            )}
          </Link>
        ) : (
          <Link href="/onboarding" className={buttonClass("primary", "sm", "hidden sm:inline-flex")}>
            Get started
          </Link>
        )}

        {/* Mobile menu button */}
        <button
          type="button"
          className="grid size-9 place-items-center rounded-lg text-muted hover:bg-surface-2 hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent md:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpenFor(open ? null : pathname)}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {/* Mobile menu panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.15 }}
            className="absolute inset-x-0 top-16 border-b border-border bg-bg px-4 pb-4 pt-2 shadow-2xl md:hidden"
          >
            <ul className="flex flex-col">
              {LINKS.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className={`block rounded-lg px-3 py-3 text-[15px] ${
                      isActive(l.href) ? "bg-surface text-fg" : "text-muted"
                    }`}
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
              <li className="mt-2 border-t border-border pt-3">
                {profile ? (
                  <Link href="/profile" className="flex items-center gap-3 rounded-lg px-3 py-2">
                    <Avatar name={profile.name} src={profile.avatarUrl} size={32} />
                    <span className="text-sm">
                      {profile.name}
                      {main && <span className="block text-xs text-muted">{main.name} · Level {main.level}</span>}
                    </span>
                  </Link>
                ) : (
                  <Link href="/onboarding" className={buttonClass("primary", "md", "w-full")}>
                    Get started
                  </Link>
                )}
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </Shell>
  );
}
