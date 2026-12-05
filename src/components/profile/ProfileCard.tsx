"use client";

import { useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Download, GraduationCap, ListChecks, Pencil, RotateCcw, Upload } from "lucide-react";
import { Avatar, buttonClass, EmptyState, LanguageDot, Panel, Pill, ProgressBar, Skeleton } from "@/components/ui";
import { LogoMark } from "@/components/Logo";
import { GithubIcon } from "@/components/GithubIcon";
import { useToast } from "@/components/Toast";
import { clearProfile, getSavedIssues, useProfile } from "@/lib/profile";
import { LEVEL_NAMES, levelReason } from "@/lib/levels";
import { LevelPlant, ReadinessSummary, TopicBreakdown } from "@/components/onboarding/SkillResult";
import { KEYS, writeJSON } from "@/lib/storage";
import { languageName, toIssueLanguage } from "@/lib/issueLanguages";
import type { SavedIssue, SkillProfile } from "@/lib/types";

export function ProfileCard() {
  const profile = useProfile();
  const router = useRouter();
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);

  if (profile === undefined) return <ProfileSkeleton />;

  if (profile === null) {
    return (
      <EmptyState
        title="No Skill Profile yet"
        text="Create one in about 2 minutes to get issues matched to your level."
        action={<Link href="/onboarding" className={buttonClass("primary", "md")}>Create my profile →</Link>}
      />
    );
  }

  function reset() {
    if (!window.confirm("Delete your Skill Profile from this browser? Saved issues are kept.")) return;
    clearProfile();
    toast("Profile removed", "info");
    router.push("/");
  }

  // Export: download the profile + journey as a JSON file (everything stays on this device otherwise)
  function exportData() {
    const data = { app: "FirstCommit", exportedAt: new Date().toISOString(), profile, savedIssues: getSavedIssues() };
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "firstcommit-profile.json";
    a.click();
    URL.revokeObjectURL(url);
    toast("Profile exported");
  }

  // Import: read a file made by Export and replace the profile + journey in this browser
  async function importData(file: File) {
    try {
      const data = JSON.parse(await file.text()) as { profile?: SkillProfile; savedIssues?: SavedIssue[] };
      const p = data.profile;
      if (!p || typeof p.name !== "string" || !Array.isArray(p.languages) || !Array.isArray(data.savedIssues ?? [])) {
        throw new Error("bad file");
      }
      if (!window.confirm(`Replace the profile and journey in this browser with "${p.name}" from the file?`)) return;
      writeJSON(KEYS.profile, p);
      writeJSON(KEYS.savedIssues, data.savedIssues ?? []);
      toast("Profile imported");
    } catch {
      toast("That file is not a FirstCommit export.", "info");
    }
  }

  const main = profile.languages[0];

  return (
    <div className="grid gap-5 min-[900px]:grid-cols-[280px_minmax(0,1fr)]">
      {/* Left: who you are + level badge */}
      <div className="space-y-4">
        <section className="rounded-xl border border-border bg-surface p-5 text-center">
          <div className="flex justify-center">
            <Avatar name={profile.name} src={profile.avatarUrl} size={88} />
          </div>
          <h1 className="mt-3 font-mono text-[22px] font-extrabold tracking-[-0.6px]">{profile.name}</h1>
          <p className="mt-1 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[13px] text-muted">
            <span className="inline-flex items-center gap-1.5">
              <GraduationCap className="size-4" /> {profile.year}
            </span>
            {profile.githubUsername && (
              <a href={`https://github.com/${profile.githubUsername}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 hover:text-ink">
                <GithubIcon className="size-3.5" /> @{profile.githubUsername}
              </a>
            )}
          </p>
          {profile.isDemo && <Pill tone="ai" className="mt-2">Demo profile</Pill>}

          {main && (
            // Level badge: the logo mark with your level
            <div className="retro mt-5 flex items-center gap-3 rounded-xl bg-brand-soft p-3 text-left">
              <LogoMark size={44} />
              <div className="min-w-0">
                <p className="font-mono text-lg font-extrabold leading-none text-ink">LV {main.level}</p>
                <p className="mt-1 truncate text-[13px] text-ink">
                  {main.name} · {LEVEL_NAMES[main.level]}
                </p>
              </div>
            </div>
          )}

          <div className="mt-4 flex flex-col gap-2">
            <Link href="/onboarding" className={buttonClass("secondary", "md")}>
              <Pencil className="size-3.5" /> Edit profile
            </Link>
            <Link href="/issues" className={buttonClass("ghost", "md")}>
              Find issues for me →
            </Link>
          </div>
        </section>
      </div>

      {/* Right: skills, subjects, export/import */}
      <div className="min-w-0 space-y-4">
        <Panel title="Skills">
          <ul className="space-y-4">
            {profile.languages.map((l) => (
              <li key={l.name}>
                <div className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2 font-semibold">
                    <LanguageDot name={l.name} /> {l.name}
                  </span>
                  <span className="font-mono text-xs font-bold">LV {l.level}</span>
                </div>
                <ProgressBar value={l.level / 5} label={`${l.name} level ${l.level} of 5`} className="mt-1.5" />
                <p className="mt-1 text-[13px] text-muted">{levelReason(l)}</p>
              </li>
            ))}
          </ul>
        </Panel>

        <SkillCheckPanel profile={profile} />

        <div className="grid gap-4 min-[760px]:grid-cols-2">
          <Panel title="Studied">
            <div className="flex flex-wrap gap-1.5">
              {profile.subjects.length ? profile.subjects.map((s) => <Pill key={s}>{s}</Pill>) : <span className="text-sm text-muted">Nothing added yet</span>}
            </div>
          </Panel>
          <Panel title="Interested in">
            <div className="flex flex-wrap gap-1.5">
              {profile.domains.map((d) => (
                <Pill key={d}>{d}</Pill>
              ))}
            </div>
            <p className="mt-2.5 text-[13px] text-muted">
              Issues written in: <b className="font-semibold text-ink">{languageName(toIssueLanguage(profile.issueLanguage))}</b>
            </p>
          </Panel>
        </div>

        <Panel title="Your data">
          <p className="text-[13px] text-muted">Your profile and journey live only in this browser. Export them to a file to keep a copy or move to another device.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={exportData} className={buttonClass("secondary", "sm")}>
              <Download className="size-3.5" /> Export
            </button>
            <button type="button" onClick={() => fileRef.current?.click()} className={buttonClass("secondary", "sm")}>
              <Upload className="size-3.5" /> Import
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="sr-only"
              aria-label="Import a FirstCommit profile file"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) importData(f);
                e.target.value = "";
              }}
            />
            <button type="button" onClick={reset} className={buttonClass("ghost", "sm", "ml-auto")}>
              <RotateCcw className="size-3.5" /> Reset profile
            </button>
          </div>
        </Panel>
      </div>
    </div>
  );
}

/** Last skill check: topic breakdown per language + open-source readiness + "Retake". */
function SkillCheckPanel({ profile }: { profile: SkillProfile }) {
  const checked = profile.languages.filter((l) => l.skillCheck);
  const hasOldScore = profile.languages.some((l) => l.quizScore !== undefined && !l.skillCheck);
  const retake = (
    <Link href="/onboarding?retake=1" className={buttonClass("secondary", "sm")}>
      <ListChecks className="size-3.5" /> {checked.length ? "Retake skill check" : "Take the skill check"}
    </Link>
  );

  return (
    <Panel title="Skill check" action={retake}>
      {checked.length === 0 ? (
        <p className="text-[13px] text-muted">
          {hasOldScore
            ? "Your level uses the old 5-question check. Take the new adaptive check (8 questions + 3 about open source) to see which topics you're strong in."
            : "Take the adaptive skill check to see which topics you're strong in. About 5 minutes, no timer."}
        </p>
      ) : (
        <div className="space-y-5">
          {checked.map((l) => (
            <div key={l.name}>
              <div className="mb-2 flex items-center gap-3">
                <LevelPlant level={l.level} size={44} />
                <div className="min-w-0">
                  <p className="font-semibold">
                    {l.name} · Level {l.level} {LEVEL_NAMES[l.level]}
                  </p>
                  <p className="text-xs text-muted">
                    {l.skillCheck!.correct} of {l.skillCheck!.total} correct · taken {new Date(l.skillCheck!.takenAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <TopicBreakdown check={l.skillCheck!} />
            </div>
          ))}
          {profile.readiness && (
            <div>
              <h3 className="fc-label mb-2">Open source readiness</h3>
              <ReadinessSummary readiness={profile.readiness} />
            </div>
          )}
        </div>
      )}
    </Panel>
  );
}

function ProfileSkeleton() {
  return (
    <div className="grid gap-5 min-[900px]:grid-cols-[280px_minmax(0,1fr)]" aria-hidden="true">
      <Skeleton className="h-96 rounded-xl" />
      <div className="space-y-4">
        <Skeleton className="h-56 rounded-xl" />
        <Skeleton className="h-28 rounded-xl" />
      </div>
    </div>
  );
}
