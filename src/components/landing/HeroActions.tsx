"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { buttonClass } from "@/components/ui";
import { saveProfile, seedSavedIssues, useProfile } from "@/lib/profile";
import { makeDemoProfile, makeDemoSavedIssues } from "@/lib/demo";
import { useToast } from "@/components/Toast";

export function HeroActions({ center = false }: { center?: boolean }) {
  const router = useRouter();
  const profile = useProfile();
  const toast = useToast();
  // Real profile → straight into the app. Otherwise → onboarding.
  const startHref = profile && !profile.isDemo ? "/home" : "/onboarding";

  function startDemo() {
    saveProfile(makeDemoProfile());
    seedSavedIssues(makeDemoSavedIssues()); // only if the journey is empty
    toast("Demo profile loaded");
    router.push("/issues");
  }

  return (
    <div className={`flex flex-wrap gap-3 ${center ? "justify-center" : ""}`}>
      <Link href={startHref} className={buttonClass("primary", "lg")}>
        Get started →
      </Link>
      <button type="button" onClick={startDemo} className={buttonClass("secondary", "lg")}>
        Try the demo
      </button>
    </div>
  );
}
