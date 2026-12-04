import type { Metadata } from "next";
import { ProjectsView } from "@/components/projects/ProjectsView";
import { PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "Projects" };

export default function ProjectsPage() {
  return (
    <div className="animate-page mx-auto max-w-[1180px] px-4 py-5 min-[760px]:px-[26px] min-[760px]:py-[22px]">
      <PageHeader
        crumbs={[{ label: "Home", href: "/home" }, { label: "Projects" }]}
        title="Recommended projects"
        sub="Active open-source projects with plenty of beginner issues, picked by fit (your language and domain) and activity."
      />
      <ProjectsView />
    </div>
  );
}
