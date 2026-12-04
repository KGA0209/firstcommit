import type { Metadata } from "next";
import { HomeView } from "@/components/home/HomeView";
import { RightRail } from "@/components/shell/RightRail";

export const metadata: Metadata = { title: "Home" };

export default function HomePage() {
  return (
    <div className="mx-auto flex max-w-[1180px]">
      <div className="animate-page min-w-0 flex-1 px-4 py-5 min-[760px]:px-[26px] min-[760px]:py-[22px]">
        <HomeView />
      </div>
      {/* Continue is already the featured panel on Home, so the rail skips it */}
      <RightRail showContinue={false} />
    </div>
  );
}
