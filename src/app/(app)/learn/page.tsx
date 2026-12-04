import type { Metadata } from "next";
import { LearnView } from "@/components/glossary/LearnView";
import { PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "Learn" };

export default function LearnPage() {
  return (
    <div className="animate-page mx-auto max-w-[1180px] px-4 py-5 min-[760px]:px-[26px] min-[760px]:py-[22px]">
      <PageHeader
        crumbs={[{ label: "Home", href: "/home" }, { label: "Learn" }]}
        title="Learn the words"
        sub="The open-source words you'll see on GitHub, explained in one line each, with a tiny example."
      />
      <LearnView />
    </div>
  );
}
