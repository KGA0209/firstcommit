import type { Metadata } from "next";
import { Suspense } from "react";
import { IssueFeed } from "@/components/issues/IssueFeed";
import { Glossed } from "@/components/Glossed";
import { IssueCardSkeleton } from "@/components/issues/IssueCard";

export const metadata: Metadata = { title: "Issues for you" };

export default function IssuesPage() {
  return (
    <div className="animate-page mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
      <header className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight">Issues for you</h1>
        <p className="mt-2 max-w-2xl text-muted">
          <Glossed text="Open, unassigned, no pull request yet, and active in the last 90 days. Matched to your Skill Profile." />
        </p>
      </header>
      <Suspense
        fallback={
          <div className="grid gap-3 lg:ml-[272px]">
            {[0, 1, 2].map((i) => (
              <IssueCardSkeleton key={i} />
            ))}
          </div>
        }
      >
        <IssueFeed />
      </Suspense>
    </div>
  );
}
