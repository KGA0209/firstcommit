"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Kbd } from "@/components/ui";
import { useSavedIssues } from "@/lib/profile";
import { useFeedSnapshot } from "@/lib/feedStore";
import { isActive, NAV, openPalette } from "./nav";

/** Counters next to Issues (last feed) and Journey (saved issues). */
function useCounts(): Record<string, number | undefined> {
  const saved = useSavedIssues();
  const feed = useFeedSnapshot();
  return {
    "/issues": feed.count >= 0 ? feed.count : undefined,
    "/journey": saved?.length ? saved.length : undefined,
  };
}

/**
 * Left sidebar: 210px with labels (≥1000px), 64px icons only (760-999px),
 * hidden on phones (bottom tab bar instead). It never moves (sticky).
 */
export function Sidebar({ pathname: fixedPath }: { pathname?: string }) {
  const livePath = usePathname();
  const pathname = fixedPath ?? livePath;
  return <SidebarView pathname={pathname} />;
}

export function SidebarView({ pathname }: { pathname: string | null }) {
  const counts = useCounts();
  return (
    <nav
      aria-label="Main"
      className="sticky top-14 hidden h-[calc(100dvh-56px)] w-16 shrink-0 flex-col overflow-y-auto border-r border-border bg-bg px-2.5 py-3.5 min-[760px]:flex min-[1000px]:w-[210px]"
    >
      <ul className="space-y-0.5">
        {NAV.map((item) => {
          const on = pathname ? isActive(pathname, item.href) : false;
          const count = counts[item.href];
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={on ? "page" : undefined}
                title={item.label}
                className={`flex h-9 items-center justify-center gap-2.5 rounded-lg px-2.5 text-sm transition-colors min-[1000px]:justify-between ${
                  on
                    ? "bg-surface font-bold text-ink shadow-[inset_3px_0_0_var(--brand)]"
                    : "font-medium text-muted hover:bg-surface-2 hover:text-ink"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <item.icon className="size-4 shrink-0" aria-hidden="true" />
                  <span className="hidden min-[1000px]:inline">{item.label}</span>
                </span>
                {count !== undefined && (
                  <span className="hidden rounded-[5px] bg-surface-2 px-1.5 font-mono text-[11px] font-semibold text-muted min-[1000px]:inline">
                    {count}
                    <span className="sr-only"> {item.href === "/journey" ? "saved" : "issues"}</span>
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="hidden min-[1000px]:block">
        <div className="mx-1.5 my-3 h-px bg-border" />
        <ul className="space-y-1.5 px-2.5 text-xs text-muted">
          <li className="flex items-center gap-1.5">
            <Kbd>g</Kbd>
            <Kbd>i</Kbd> Issues
          </li>
          <li>
            <button type="button" onClick={() => openPalette("search")} className="flex cursor-pointer items-center gap-1.5 hover:text-ink">
              <Kbd>/</Kbd> Search
            </button>
          </li>
          <li>
            <button type="button" onClick={() => openPalette("shortcuts")} className="flex cursor-pointer items-center gap-1.5 hover:text-ink">
              <Kbd>?</Kbd> Shortcuts
            </button>
          </li>
        </ul>
      </div>
    </nav>
  );
}

/** Phones (< 760px): the same 5 places as a bottom tab bar. */
export function BottomTabs({ pathname: fixedPath }: { pathname?: string }) {
  const livePath = usePathname();
  const pathname = fixedPath ?? livePath;
  return <BottomTabsView pathname={pathname} />;
}

export function BottomTabsView({ pathname }: { pathname: string | null }) {
  const counts = useCounts();
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] min-[760px]:hidden"
    >
      {NAV.map((item) => {
        const on = pathname ? isActive(pathname, item.href) : false;
        const count = counts[item.href];
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={on ? "page" : undefined}
            className={`relative flex h-14 flex-col items-center justify-center gap-0.5 text-[11px] ${
              on ? "font-bold text-ink" : "font-medium text-muted"
            }`}
          >
            {on && <span className="absolute inset-x-4 top-0 h-[3px] rounded-b bg-brand" aria-hidden="true" />}
            <span className="relative">
              <item.icon className="size-[18px]" aria-hidden="true" />
              {count !== undefined && item.href === "/journey" && (
                <span className="absolute -right-2.5 -top-1.5 rounded-full bg-brand-soft px-1 font-mono text-[9px] font-bold leading-[14px] text-brand-text">
                  {count}
                </span>
              )}
            </span>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
