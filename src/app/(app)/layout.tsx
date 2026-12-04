import { Suspense } from "react";
import { TopBar } from "@/components/shell/TopBar";
import { BottomTabs, BottomTabsView, Sidebar, SidebarView } from "@/components/shell/Sidebar";
import { CommandPalette } from "@/components/shell/CommandPalette";

// GitHub-style app shell for every page after onboarding:
// top bar · fixed left sidebar · page content (some pages add a right rail).
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#content" className="sr-only z-50 rounded-lg bg-surface px-3 py-2 focus:not-sr-only focus:fixed focus:left-3 focus:top-3">
        Skip to content
      </a>
      <TopBar />
      <div className="flex flex-1">
        <Suspense fallback={<SidebarView pathname={null} />}>
          <Sidebar />
        </Suspense>
        <main id="content" className="min-w-0 flex-1 pb-20 min-[760px]:pb-0">
          {children}
        </main>
      </div>
      <Suspense fallback={<BottomTabsView pathname={null} />}>
        <BottomTabs />
      </Suspense>
      <CommandPalette />
    </div>
  );
}
