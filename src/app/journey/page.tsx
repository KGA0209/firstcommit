import type { Metadata } from "next";
import { JourneyView } from "@/components/journey/JourneyView";
import { Glossed } from "@/components/Glossed";

export const metadata: Metadata = { title: "My Journey" };

export default function JourneyPage() {
  return (
    <div className="animate-page mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
      <header className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight">My Journey</h1>
        <p className="mt-2 max-w-2xl text-muted">
          <Glossed text="Every issue you save, from “Interested” to “Merged”. Each merge levels you up." />
        </p>
      </header>
      <JourneyView />
    </div>
  );
}
