"use client";

import Link from "next/link";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { buttonClass } from "@/components/ui";
import { useProfile } from "@/lib/profile";

/** Landing page top nav: logo · How it works · Learn · Light|Dark · Open app */
export function LandingNav() {
  const profile = useProfile();
  return (
    <header className="mx-auto flex max-w-[1180px] items-center justify-between gap-4 px-4 py-[18px] sm:px-6">
      <Logo size={30} textClassName="text-[19px]" />
      <nav aria-label="Main" className="flex items-center gap-[22px] text-sm text-muted">
        <a href="#how" className="hidden hover:text-ink min-[760px]:inline">How it works</a>
        <Link href="/learn" className="hidden hover:text-ink min-[760px]:inline">Learn</Link>
        <ThemeToggle />
        <span className="hidden sm:block">
          <Link href={profile ? "/home" : "/onboarding"} className={buttonClass("secondary", "sm")}>
            Open app
          </Link>
        </span>
      </nav>
    </header>
  );
}
