import type { Metadata } from "next";
import { ProfileCard } from "@/components/profile/ProfileCard";

export const metadata: Metadata = { title: "Your Skill Profile" };

export default function ProfilePage() {
  return (
    <div className="animate-page mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <ProfileCard />
    </div>
  );
}
