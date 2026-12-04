import type { Metadata } from "next";
import { Suspense } from "react";
import { IssueDetailView } from "@/components/issue/IssueDetailView";
import { CursorLoader } from "@/components/Logo";

export const metadata: Metadata = { title: "Issue" };

// Reads the URL params (inside Suspense, as Cache Components requires) and hands them to the client view.
async function IssueFromParams({ params }: { params: Promise<{ owner: string; repo: string; number: string }> }) {
  const { owner, repo, number } = await params;
  return <IssueDetailView owner={decodeURIComponent(owner)} repo={decodeURIComponent(repo)} number={Number(number)} />;
}

export default function IssuePage(props: PageProps<"/issues/[owner]/[repo]/[number]">) {
  return (
    <div className="animate-page mx-auto max-w-[1180px] px-4 py-5 min-[760px]:px-[26px] min-[760px]:py-[22px]">
      <Suspense fallback={<CursorLoader label="Loading the issue…" className="py-32" />}>
        <IssueFromParams params={props.params} />
      </Suspense>
    </div>
  );
}
