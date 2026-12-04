import {
  Compass,
  GitMerge,
  Layers,
  ShieldCheck,
  Sparkles,
  Target,
  TriangleExclamationPoint,
  UserRound,
  Clock,
  BookOpen,
} from "lucide-react";
import Link from "next/link";
import { Glossed } from "@/components/Glossed";
import { HeroActions } from "@/components/landing/HeroActions";
import { HeroVisual } from "@/components/landing/HeroVisual";
import { LiveStat } from "@/components/landing/LiveStat";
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

export default function Home() {
  return (
    <div className="animate-page">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="bg-grid absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" />
        <div className="mx-auto grid max-w-6xl items-center gap-14 px-4 pb-20 pt-14 sm:px-6 md:pt-20 lg:grid-cols-[1.1fr_1fr] lg:pb-28 lg:pt-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs text-muted">
              <span className="size-1.5 rounded-full bg-primary" />
              For 1st and 2nd year college students
            </span>
            <h1 className="mt-6 text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.6rem]">
              Your first open-source contribution,{" "}
              <span className="bg-gradient-to-r from-primary to-[color-mix(in_oklab,var(--primary)_55%,var(--accent))] bg-clip-text text-transparent">
                made simple.
              </span>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">
              FirstCommit finds GitHub issues that match your skills and guides you until your pull request is merged.
            </p>
            <div className="mt-8">
              <HeroActions />
            </div>
            <p className="mt-5 flex items-center gap-2 text-sm text-muted">
              <ShieldCheck className="size-4 text-primary" />
              No sign-up. Your profile stays in your browser.
            </p>
          </div>
          <HeroVisual />
        </div>
      </section>

      <LiveStat />

      {/* Problem */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 md:py-28">
        <Eyebrow>The problem</Eyebrow>
        <h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
          Wanting to contribute is easy. Knowing where to start is not.
        </h2>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {PROBLEMS.map((p) => (
            <div
              key={p.title}
              className="rounded-xl border border-border bg-surface p-6 transition-all hover:-translate-y-0.5 hover:border-border-strong"
            >
              <span className="grid size-10 place-items-center rounded-lg border border-border bg-bg text-muted">
                <p.icon className="size-5" />
              </span>
              <h3 className="mt-5 font-semibold leading-snug">{p.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted"><Glossed text={p.text} /></p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="border-y border-border bg-surface/40">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 md:py-28">
          <Eyebrow>How it works</Eyebrow>
          <h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
            Four steps from zero to merged.
          </h2>
          <ol className="relative mt-12 grid gap-8 md:grid-cols-4 md:gap-6">
            {/* connecting line like a git branch */}
            <span className="absolute left-5 top-5 hidden h-0.5 w-[calc(100%-2.5rem)] bg-gradient-to-r from-border-strong via-primary/50 to-primary md:block" aria-hidden="true" />
            <span className="absolute bottom-5 left-5 top-5 w-0.5 bg-gradient-to-b from-border-strong via-primary/50 to-primary md:hidden" aria-hidden="true" />
            {STEPS.map((s, i) => (
              <li key={s.title} className="relative flex gap-4 md:block">
                <span
                  className={`relative z-10 grid size-10 shrink-0 place-items-center rounded-full border-2 ${
                    i === STEPS.length - 1
                      ? "border-primary bg-primary text-primary-fg"
                      : "border-border-strong bg-bg text-fg"
                  }`}
                >
                  <s.icon className="size-[18px]" />
                </span>
                <div className="md:mt-5">
                  <p className="font-mono text-xs text-muted">Step {i + 1}</p>
                  <h3 className="mt-1 text-lg font-semibold">{s.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted"><Glossed text={s.text} /></p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Principle */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 md:py-28">
        <div className="relative overflow-hidden rounded-2xl border border-border bg-surface px-6 py-14 text-center sm:px-12">
          <div className="absolute inset-0 -z-0 bg-[radial-gradient(ellipse_at_center,color-mix(in_oklab,var(--primary)_10%,transparent),transparent_70%)]" />
          <div className="relative">
            <span className="mx-auto grid size-12 place-items-center rounded-full border border-primary/40 bg-primary/10 text-primary">
              <Sparkles className="size-5" />
            </span>
            <p className="mt-6 text-2xl font-semibold tracking-tight sm:text-3xl">
              AI explains and guides. <span className="text-primary">You write the code.</span>
            </p>
            <p className="mx-auto mt-4 max-w-xl text-muted">
              FirstCommit never writes the fix for you. You do the real work, and real maintainers review it. That&apos;s
              what makes your first merge count.
            </p>
            <div className="mt-8 flex justify-center">
              <HeroActions center />
            </div>
          </div>
        </div>
        <p className="mt-6 flex items-center justify-center gap-2 text-sm text-muted">
          <Compass className="size-4" /> New to the words? See the{" "}
          <Link href="/glossary" className="text-accent hover:underline">open source glossary</Link>.
        </p>
      </section>
    </div>
  );
}
