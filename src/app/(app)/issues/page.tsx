import type { Metadata } from "next";
import { Suspense } from "react";
import { IssueFeed } from "@/components/issues/IssueFeed";
import { IssueList, IssueRowSkeleton } from "@/components/issues/IssueRow";
import { Glossed } from "@/components/Glossed";
import { PageHeader } from "@/components/ui";
import { RightRail } from "@/components/shell/RightRail";

export const metadata: Metadata = { title: "Issues for you" };

export default function IssuesPage() {
  return (
    <div className="mx-auto flex max-w-[1180px]">
      <div className="animate-page min-w-0 flex-1 px-4 py-5 min-[760px]:px-[26px] min-[760px]:py-[22px]">
        <PageHeader
          crumbs={[{ label: "Home", href: "/home" }, { label: "Issues" }]}
          title="Issues for you"
          sub={<Glossed text="Free to take, active projects, matched to your Skill Profile. No assignee and no pull request yet." />}
        />
        <Suspense
          fallback={
            <IssueList>
              {[0, 1, 2, 3].map((i) => (
                <IssueRowSkeleton key={i} />
              ))}
            </IssueList>
          }
        >
          <IssueFeed />
        </Suspense>
      </div>
      <RightRail />
    </div>
  );
}
