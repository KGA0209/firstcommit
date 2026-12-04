import { BookOpen, CircleDot, FolderGit2, House, Route } from "lucide-react";

// The 5 main places in the app (sidebar, bottom tabs, ⌘K palette, "g" shortcuts).
export const NAV = [
  { href: "/home", label: "Home", icon: House, key: "h" },
  { href: "/issues", label: "Issues", icon: CircleDot, key: "i" },
  { href: "/projects", label: "Projects", icon: FolderGit2, key: "p" },
  { href: "/journey", label: "Journey", icon: Route, key: "j" },
  { href: "/learn", label: "Learn", icon: BookOpen, key: "l" },
] as const;

export function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(href + "/");
}

/** Open the ⌘K command palette from anywhere. */
export function openPalette(mode: "search" | "shortcuts" = "search") {
  window.dispatchEvent(new CustomEvent("fc-palette", { detail: mode }));
}
