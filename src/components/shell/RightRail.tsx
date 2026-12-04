"use client";

import Link from "next/link";
import { buttonClass, Panel, ProgressBar, Skeleton } from "@/components/ui";
import { useProfile, useSavedIssues } from "@/lib/profile";
import { checklistDone, CHECKLIST_STEPS, continueItem, issueHref, nextStep } from "@/lib/journey";

/** Right rail (280px) on Home and Issues: Continue (featured), Skill profile, Tip. Hidden < 1000px. */
export function RightRail({ showContinue = true }: { showContinue?: boolean }) {
  return (
    <aside
      aria-label="Your progress"
      className="hidden w-[280px] shrink-0 flex-col gap-3.5 border-l border-border bg-bg px-[18px] py-[22px] min-[1000px]:flex"
    >
      {showContinue && <ContinuePanel featured />}
      <SkillPanel />
      <TipPanel />
    </aside>
  );
}

export function ContinuePanel({ featured = false }: { featured?: boolean }) {
  const saved = useSavedIssues();
  if (saved === undefined) return <Skeleton className="h-40 rounded-xl" />;
  const item = continueItem(saved);
  if (!item) {
    return (
      <Panel title="Continue" featured={featured}>
        <p className="text-sm text-muted">Nothing in progress yet. Save an issue to start.</p>
        <Link href="/issues" className={buttonClass("primary", "sm", "mt-3")}>Find an issue</Link>
      </Panel>
    );
  }
  const done = checklistDone(item);
  const next = nextStep(item);
  return (
    <Panel title="Continue" featured={featured}>
      <p className="line-clamp-2 text-[15px] font-semibold leading-snug">{item.title}</p>
      <p className="mt-0.5 truncate text-xs text-muted">{item.repo}</p>
      <ProgressBar value={done / CHECKLIST_STEPS.length} label="Checklist progress" className="mt-2.5" />
      <p className="mt-1.5 text-[13px] text-muted">
        Checklist {done} of {CHECKLIST_STEPS.length}
        {next && <> · next: {next}</>}
      </p>
      <Link href={issueHref(item.key)} className={buttonClass("primary", "sm", "mt-3")}>Resume</Link>
    </Panel>
  );
}

export function SkillPanel() {
  const profile = useProfile();
  if (profile === undefined) return <Skeleton className="h-28 rounded-xl" />;
  if (!profile) return null;
  return (
    <Panel title="Skill profile" action={<Link href="/profile" className="text-xs font-medium text-brand-text hover:underline">View</Link>}>
      <ul className="space-y-2.5">
        {profile.languages.slice(0, 4).map((l) => (
          <li key={l.name}>
            <div className="flex justify-between text-[13px]">
              <span>{l.name}</span>
              <span className="font-mono text-xs font-bold">LV {l.level}</span>
            </div>
            <ProgressBar value={l.level / 5} label={`${l.name} level ${l.level} of 5`} className="mt-1" />
          </li>
        ))}
      </ul>
    </Panel>
  );
}

export function TipPanel() {
  const profile = useProfile();
  const main = profile?.languages[0];
  const tip = !main
    ? "Start with Easy issues in docs. They are the fastest way to your first merge."
    : main.level >= 5
      ? `${main.name} is at the top level. Try Medium and Hard issues, or help other beginners in reviews.`
      : `Start with Easy issues in docs. One merged PR takes ${main.name} to Level ${main.level + 1}.`;
  return (
    <Panel ai title="✦ Tip">
      <p className="text-[13px] leading-relaxed text-ink">{tip}</p>
    </Panel>
  );
}
