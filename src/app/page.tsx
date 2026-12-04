import { BookOpen, Clock, GitMerge, Layers, Target, TriangleExclamationPoint, UserRound } from "lucide-react";
import { Glossed } from "@/components/Glossed";
import { Footer } from "@/components/Footer";
import { LandingNav } from "@/components/landing/LandingNav";
import { HeroActions } from "@/components/landing/HeroActions";
import { Terminal } from "@/components/landing/Terminal";
import { AppPreview } from "@/components/landing/AppPreview";
import { Eyebrow } from "@/components/ui";

const PROBLEMS = [
  {
    icon: Layers,
    title: "Thousands of issues, no idea which fit you",
    text: "GitHub search shows everything. Nothing tells you what matches the skills you have today.",
  },
  {
    icon: Clock,
    title: "Good first issues are often taken or dead",
    text: "Many are already assigned, have a pull request open, or sit in repos nobody maintains.",
  },
  {
    icon: TriangleExclamationPoint,
    title: "Setup and PR rules scare beginners away",
    text: "Big codebases, long setup steps and unwritten rules make it easy to give up before you start.",
  },
];

const STEPS = [
  { icon: UserRound, title: "Profile", text: "Tell us what you know. We check your GitHub and run a 2-minute skill check." },
  { icon: Target, title: "Match", text: "See only open, unassigned issues with no PR, in active repos, at your level." },
  { icon: BookOpen, title: "Understand", text: "AI explains each issue in simple words: what to do, which files, what to learn." },
  { icon: GitMerge, title: "Merge", text: "A step-by-step PR checklist takes you from fork to merged." },
];

const TRUST = ["Live GitHub issues", "Matched to your level", "AI guides, you code"];

export default function Landing() {
  return (
    <div className="animate-page">
      <LandingNav />

      <main>
        {/* Hero */}
        <section className="mx-auto grid max-w-[1180px] items-center gap-10 px-4 pb-14 pt-4 sm:px-6 min-[760px]:grid-cols-[1.1fr_0.9fr] min-[760px]:pt-9">
          <div>
            <Eyebrow>Open source, for beginners</Eyebrow>
            <h1 className="mb-4 mt-3.5 font-mono text-[34px] font-extrabold leading-[1.08] tracking-[-1.2px] text-ink min-[760px]:text-[46px] min-[760px]:tracking-[-1.6px]">
              Your <span className="fc-marker">first commit</span> starts here.
            </h1>
            <p className="mb-[26px] max-w-[520px] text-[17px] text-muted">
              FirstCommit learns what you know, finds GitHub issues you can actually solve, and guides you step by step until your pull request is merged.
            </p>
            <HeroActions />
            <ul className="mt-[22px] flex flex-wrap gap-x-[18px] gap-y-2 text-[13px] text-muted">
              {TRUST.map((t) => (
                <li key={t}>
                  <span className="font-bold text-ok-text" aria-hidden="true">✓ </span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <Terminal />
        </section>

        {/* How it works */}
        <section id="how" className="mx-auto max-w-[1180px] scroll-mt-6 px-4 py-14 sm:px-6">
          <p className="fc-label">How it works</p>
          <h2 className="mt-2 max-w-2xl font-mono text-[26px] font-extrabold leading-tight tracking-[-0.8px] sm:text-3xl">
            Four steps from zero to merged.
          </h2>
          <ol className="mt-8 grid gap-4 min-[640px]:grid-cols-2 min-[1000px]:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.title} className="rounded-xl border border-border bg-surface p-5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-extrabold text-brand-text">{String(i + 1).padStart(2, "0")}</span>
                  <s.icon className="size-[18px] text-muted" aria-hidden="true" />
                </div>
                <h3 className="mt-3 font-mono text-[17px] font-bold">{s.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted"><Glossed text={s.text} /></p>
              </li>
            ))}
          </ol>
        </section>

        {/* Product screenshot */}
        <section className="mx-auto max-w-[1180px] px-4 py-8 sm:px-6">
          <p className="fc-label mb-3">Inside the app</p>
          <AppPreview />
        </section>

        {/* Problem */}
        <section className="mx-auto max-w-[1180px] px-4 py-14 sm:px-6">
          <p className="fc-label">The problem</p>
          <h2 className="mt-2 max-w-2xl font-mono text-[26px] font-extrabold leading-tight tracking-[-0.8px] sm:text-3xl">
            Wanting to contribute is easy. Knowing where to start is not.
          </h2>
          <div className="mt-8 grid gap-4 min-[760px]:grid-cols-3">
            {PROBLEMS.map((p) => (
              <div key={p.title} className="rounded-xl border border-border bg-surface p-5">
                <span className="grid size-9 place-items-center rounded-lg bg-surface-2 text-muted">
                  <p.icon className="size-[18px]" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-semibold leading-snug">{p.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted"><Glossed text={p.text} /></p>
              </div>
            ))}
          </div>
        </section>

        {/* Final CTA */}
        <section className="mx-auto max-w-[1180px] px-4 pb-20 pt-8 sm:px-6">
          <div className="rounded-xl border border-border bg-surface px-6 py-12 text-center">
            <p className="font-mono text-2xl font-extrabold tracking-[-0.8px] sm:text-[28px]">
              AI explains and guides. <span className="text-brand-text">You write the code.</span>
            </p>
            <p className="mx-auto mt-3 max-w-xl text-muted">
              FirstCommit never writes the fix for you. You do the real work, and real maintainers review it. That&apos;s what makes your first merge count.
            </p>
            <div className="mt-7">
              <HeroActions center />
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
