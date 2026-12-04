import type { Metadata } from "next";
import { JourneyView } from "@/components/journey/JourneyView";
import { Glossed } from "@/components/Glossed";
import { PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "My Journey" };

export default function JourneyPage() {
  return (
    <div className="animate-page mx-auto max-w-[1180px] px-4 py-5 min-[760px]:px-[26px] min-[760px]:py-[22px]">
      <PageHeader
        crumbs={[{ label: "Home", href: "/home" }, { label: "Journey" }]}
        title="My Journey"
        sub={<Glossed text="Every issue you save, from “Interested” to “Merged”. Each merge levels you up." />}
      />
      <JourneyView />
    </div>
  );
}
