import type { Metadata } from "next";
import { GlossaryView } from "@/components/glossary/GlossaryView";

export const metadata: Metadata = { title: "Glossary" };

export default function GlossaryPage() {
  return (
    <div className="animate-page mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
      <header className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight">Open source glossary</h1>
        <p className="mt-2 max-w-2xl text-muted">The words you&apos;ll see on GitHub, explained in one line each, with a tiny example.</p>
      </header>
      <GlossaryView />
    </div>
  );
}
