import type { Metadata } from "next";
import { Suspense } from "react";
import { OnboardingForm, OnboardingSkeleton } from "@/components/onboarding/OnboardingForm";
import { NeedProfileNote } from "@/components/onboarding/NeedProfileNote";

export const metadata: Metadata = { title: "Create your Skill Profile" };

export default function OnboardingPage() {
  return (
    <div className="animate-page mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-14">
      <Suspense>
        <NeedProfileNote />
      </Suspense>
      <h1 className="text-3xl font-semibold tracking-tight">Build your Skill Profile</h1>
      <p className="mt-2 text-muted">
        Takes about 2 minutes. We use it to show you issues you can actually finish.
      </p>
      <div className="mt-8">
        <Suspense fallback={<OnboardingSkeleton />}>
          <OnboardingForm />
        </Suspense>
      </div>
    </div>
  );
}
