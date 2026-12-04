import type { Metadata } from "next";
import { ComingSoon } from "@/components/ComingSoon";

export const metadata: Metadata = { title: "Projects" };

export default function ProjectsPage() {
  return <ComingSoon title="Recommended projects" text="Beginner-friendly repos picked for your languages and domains. Coming in the next build phase." />;
}
