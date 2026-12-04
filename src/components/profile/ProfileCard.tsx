"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, GraduationCap, Pencil, RotateCcw, Compass, BookOpen } from "lucide-react";
import { Avatar, buttonClass, LanguageDot, LevelBars, Skeleton } from "@/components/ui";
import { GithubIcon } from "@/components/GithubIcon";
import { useToast } from "@/components/Toast";
import { clearProfile, useProfile } from "@/lib/profile";
import { LEVEL_NAMES, levelReason } from "@/lib/levels";

export function ProfileCard() {
  const profile = useProfile();
  const router = useRouter();
  const toast = useToast();

  if (profile === undefined) return <ProfileSkeleton />;

  if (profile === null) {
    return (
      <div className="flex flex-col items-center rounded-2xl border border-border bg-surface px-6 py-16 text-center">
        <span className="grid size-12 place-items-center rounded-full bg-primary/10 text-primary">
          <GraduationCap className="size-6" />
        </span>
        <h2 className="mt-4 text-lg font-semibold">No Skill Profile yet</h2>
        <p className="mt-1 max-w-sm text-sm text-muted">Create one in about 2 minutes to get issues matched to your level.</p>
        <Link href="/onboarding" className={buttonClass("primary", "md", "mt-6")}>
          Create my profile <ArrowRight className="size-4" />
        </Link>
      </div>
    );
  }

  function reset() {
    if (!window.confirm("Delete your Skill Profile from this browser? Saved issues are kept.")) return;
    clearProfile();
    toast("Profile removed", "info");
    router.push("/");
  }

  const main = profile.languages[0];

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-surface">
      {/* Header band */}
      <div className="relative border-b border-border px-6 pb-6 pt-8 sm:px-8">
        <div className="bg-grid absolute inset-0 opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
          <Avatar name={profile.name} src={profile.avatarUrl} size={72} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight">{profile.name}</h1>
              {profile.isDemo && (
                <span className="rounded-full border border-accent/40 bg-accent/10 px-2 py-0.5 text-xs text-accent">Demo</span>
              )}
            </div>
            <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
              <span className="inline-flex items-center gap-1.5">
                <GraduationCap className="size-4" /> {profile.year}
              </span>
              {profile.githubUsername && (
                <a
                  href={`https://github.com/${profile.githubUsername}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-fg"
                >
                  <GithubIcon className="size-3.5" /> @{profile.githubUsername}
                </a>
              )}
            </p>
          </div>
          <div className="flex gap-2">
            <Link href="/onboarding" className={buttonClass("secondary", "sm")}>
              <Pencil className="size-3.5" /> Edit profile
            </Link>
          </div>
        </div>
        {main && (
          <div className="relative mt-6 inline-flex items-center gap-3 rounded-lg border border-primary/30 bg-primary/5 px-3 py-2 text-sm">
            <LanguageDot name={main.name} />
            <span>
              Main language <span className="font-medium">{main.name}</span>
            </span>
            <span className="font-mono text-xs text-primary">
              Level {main.level} · {LEVEL_NAMES[main.level]}
            </span>
          </div>
        )}
      </div>

      {/* Languages */}
      <section className="px-6 py-6 sm:px-8">
        <h2 className="text-sm font-medium uppercase tracking-wider text-muted">Languages</h2>
        <ul className="mt-4 space-y-4">
          {profile.languages.map((l) => (
            <li key={l.name} className="grid gap-1.5 sm:grid-cols-[10rem_1fr_auto] sm:items-center sm:gap-4">
              <span className="flex items-center gap-2 font-medium">
                <LanguageDot name={l.name} /> {l.name}
              </span>
              <span className="text-sm text-muted">{levelReason(l)}</span>
              <span className="flex items-center gap-3">
                <LevelBars level={l.level} />
                <span className="w-10 font-mono text-xs text-primary">Lv {l.level}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <div className="grid border-t border-border sm:grid-cols-2">
        <section className="px-6 py-6 sm:border-r sm:border-border sm:px-8">
          <h2 className="flex items-center gap-2 text-sm font-medium uppercase tracking-wider text-muted">
            <BookOpen className="size-4" /> Studied
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {profile.subjects.length ? (
              profile.subjects.map((s) => (
                <span key={s} className="rounded-full border border-border bg-bg px-3 py-1 text-sm">{s}</span>
              ))
            ) : (
              <span className="text-sm text-muted">Nothing added yet</span>
            )}
          </div>
        </section>
        <section className="border-t border-border px-6 py-6 sm:border-t-0 sm:px-8">
          <h2 className="flex items-center gap-2 text-sm font-medium uppercase tracking-wider text-muted">
            <Compass className="size-4" /> Interested in
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {profile.domains.map((d) => (
              <span key={d} className="rounded-full border border-border bg-bg px-3 py-1 text-sm">{d}</span>
            ))}
          </div>
        </section>
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-border bg-bg/40 px-6 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <button type="button" onClick={reset} className={buttonClass("ghost", "sm", "self-start")}>
          <RotateCcw className="size-3.5" /> Reset profile
        </button>
        <Link href="/issues" className={buttonClass("primary", "md")}>
          Find issues for me <ArrowRight className="size-4" />
        </Link>
      </div>
    </div>
  );
}

function ProfileSkeleton() {
  return (
    <div className="space-y-6 rounded-2xl border border-border bg-surface p-8" aria-hidden="true">
      <div className="flex items-center gap-5">
        <Skeleton className="size-[72px] rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-32" />
        </div>
      </div>
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-5/6" />
      <Skeleton className="h-4 w-2/3" />
    </div>
  );
}
