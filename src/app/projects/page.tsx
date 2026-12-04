import type { Metadata } from "next";
import { ProjectsView } from "@/components/projects/ProjectsView";

export const metadata: Metadata = { title: "Projects" };

export default function ProjectsPage() {
  return (
    <div className="animate-page mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
      <header className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight">Recommended projects</h1>
        <p className="mt-2 max-w-2xl text-muted">
          Active open-source projects with plenty of beginner issues, picked only by fit (your language and domain) and
          activity, never by brand.
        </p>
      </header>
      <ProjectsView />
    </div>
  );
}
