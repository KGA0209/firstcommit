"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Play } from "lucide-react";
import { buttonClass } from "@/components/ui";
import { saveProfile, seedSavedIssues, useProfile } from "@/lib/profile";
import { makeDemoProfile, makeDemoSavedIssues } from "@/lib/demo";
import { useToast } from "@/components/Toast";

export function HeroActions({ center = false }: { center?: boolean }) {
  const router = useRouter();
  const profile = useProfile();
  const toast = useToast();
  // Real profile → straight to issues. Otherwise → onboarding.
  const startHref = profile && !profile.isDemo ? "/issues" : "/onboarding";

  function startDemo() {
    saveProfile(makeDemoProfile());
    seedSavedIssues(makeDemoSavedIssues()); // only if the journey is empty
    toast("Demo profile loaded");
    router.push("/issues");
  }

  return (
    <div className={`flex flex-col gap-3 sm:flex-row ${center ? "sm:justify-center" : ""}`}>
      <Link href={startHref} className={buttonClass("primary", "lg", "group")}>
        Get started
        <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
      </Link>
      <button type="button" onClick={startDemo} className={buttonClass("secondary", "lg")}>
        <Play className="size-4" />
        Try the demo
      </button>
    </div>
  );
}
