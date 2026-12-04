import type { Metadata } from "next";
import { ProfileCard } from "@/components/profile/ProfileCard";
import { PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "Your Skill Profile" };

export default function ProfilePage() {
  return (
    <div className="animate-page mx-auto max-w-[1180px] px-4 py-5 min-[760px]:px-[26px] min-[760px]:py-[22px]">
      <PageHeader crumbs={[{ label: "Home", href: "/home" }, { label: "Profile" }]} title="Skill Profile" />
      <ProfileCard />
    </div>
  );
}
