import type { Metadata } from "next";
import { ComingSoon } from "@/components/ComingSoon";

export const metadata: Metadata = { title: "Glossary" };

export default function GlossaryPage() {
  return <ComingSoon title="Open source glossary" text="Simple meanings for words like fork, branch, pull request and merge. Coming in the next build phase." />;
}
