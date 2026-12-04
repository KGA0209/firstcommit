import type { Metadata } from "next";
import { Suspense } from "react";
import { IssueDetailView } from "@/components/issue/IssueDetailView";
import { Skeleton } from "@/components/ui";

export const metadata: Metadata = { title: "Issue" };

// Reads the URL params (inside Suspense, as Cache Components requires) and hands them to the client view.
async function IssueFromParams({ params }: { params: Promise<{ owner: string; repo: string; number: string }> }) {
  const { owner, repo, number } = await params;
  return <IssueDetailView owner={decodeURIComponent(owner)} repo={decodeURIComponent(repo)} number={Number(number)} />;
}

export default function IssuePage(props: PageProps<"/issues/[owner]/[repo]/[number]">) {
  return (
    <div className="animate-page mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <Suspense fallback={<Skeleton className="h-96 w-full rounded-2xl" />}>
        <IssueFromParams params={props.params} />
      </Suspense>
    </div>
  );
}
