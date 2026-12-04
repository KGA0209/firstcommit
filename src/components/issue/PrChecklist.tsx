"use client";

import { Check, ExternalLink } from "lucide-react";
import { CommandBox, CopyButton } from "@/components/CopyButton";
import { useToast } from "@/components/Toast";
import { Glossed, Term } from "@/components/Glossed";
import { ProgressBar } from "@/components/ui";
import { saveIssueDetail, updateSavedIssue, useSavedIssues } from "@/lib/profile";
import type { DifficultyInfo, IssueDetail } from "@/lib/types";

interface Step {
  id: string;
  title: string;
  text?: string;
  command?: string;
  copyText?: string; // e.g. the polite comment
  link?: { href: string; label: string; external?: boolean };
}

function buildSteps(d: IssueDetail, username: string | undefined): Step[] {
  const you = username || "<your-username>";
  const branch = `fix-issue-${d.number}`;
  const shortTitle = d.title.replace(/["`$\\]/g, "").replace(/\s+/g, " ").trim().slice(0, 50);
  const repoUrl = `https://github.com/${d.owner}/${d.repo}`;
  return [
    {
      id: "comment",
      title: "Ask if you can work on it",
      text: "Post a short, polite comment on the issue before you start.",
      copyText: `Hi! I'm a student and I'd like to work on this issue. Is it still available? If so, could you assign it to me? Thanks!`,
      link: { href: d.url, label: "Open the issue", external: true },
    },
    {
      id: "fork",
      title: "Fork the repo",
      text: "This makes your own copy of the project on GitHub.",
      link: { href: `${repoUrl}/fork`, label: "Fork on GitHub", external: true },
    },
    {
      id: "clone",
      title: "Clone your fork",
      text: username ? undefined : "Add your GitHub username to your profile to fill this in.",
      command: `git clone https://github.com/${you}/${d.repo}.git\ncd ${d.repo}`,
    },
    { id: "branch", title: "Create a branch", command: `git checkout -b ${branch}` },
    {
      id: "change",
      title: "Make the change and test it",
      text: "Follow the setup steps, make your change, then run the project or its tests.",
      link: { href: "#explainer", label: "Back to the explainer" },
    },
    { id: "commit", title: "Commit your work", command: `git add .\ngit commit -m "Fix #${d.number}: ${shortTitle}"` },
    { id: "push", title: "Push your branch", command: `git push origin ${branch}` },
    {
      id: "pr",
      title: "Open a pull request",
      text: `In the description, write “Closes #${d.number}” so GitHub links your PR to this issue.`,
      copyText: `Closes #${d.number}`,
      link: {
        href: `${repoUrl}/compare/${d.repoInfo.defaultBranch}...${you}:${branch}?expand=1`,
        label: "Open the compare page",
        external: true,
      },
    },
    {
      id: "review",
      title: "Respond to review comments",
      text: "Maintainers may ask for changes. Push more commits to the same branch; your PR updates itself.",
    },
  ];
}

export function PrChecklist({
  detail,
  username,
  difficulty,
  onShowExplainer,
}: {
  detail: IssueDetail;
  username?: string;
  difficulty?: DifficultyInfo;
  /** On the issue page the explainer is in another tab: this switches to it. */
  onShowExplainer?: () => void;
}) {
  const saved = useSavedIssues();
  const toast = useToast();
  const item = saved?.find((s) => s.key === detail.key);
  const done = item?.checklist ?? {};
  const steps = buildSteps(detail, username);
  const count = steps.filter((s) => done[s.id]).length;

  function toggle(id: string) {
    const next = { ...done, [id]: !done[id] };
    if (!item) {
      // Checking a step saves the issue to the Journey as "Working"
      saveIssueDetail({ ...detail, language: detail.repoInfo.language, difficulty: difficulty?.level }, "working");
      toast("Saved to Journey as Working");
    }
    let status = item?.status ?? "working";
    if (id === "pr" && next.pr && (status === "interested" || status === "working")) {
      status = "pr_opened";
      toast("Status set to PR opened");
    } else if (status === "interested") {
      status = "working";
    }
    updateSavedIssue(detail.key, { checklist: next, status });
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface">
      <header className="px-5 py-4">
        <div className="flex items-center justify-between">
          <h2 className="font-mono text-[15px] font-extrabold tracking-[-0.3px]">
            Your first <Term id="pull-request">PR</Term> checklist
          </h2>
          <span className="font-mono text-xs font-bold text-muted">
            {count}/{steps.length}
          </span>
        </div>
        <ProgressBar value={count / steps.length} label="Checklist progress" className="mt-3" />
      </header>

      <ol className="border-t border-border">
        {steps.map((step, i) => {
          const checked = Boolean(done[step.id]);
          return (
            <li key={step.id} className="relative flex gap-3 border-b border-border px-5 py-4 last:border-b-0">
              <button
                type="button"
                role="checkbox"
                aria-checked={checked}
                aria-label={`Step ${i + 1}: ${step.title}`}
                onClick={() => toggle(step.id)}
                className={`mt-0.5 grid size-5 shrink-0 cursor-pointer place-items-center rounded-md border-[1.5px] transition-colors ${
                  checked ? "border-ok bg-ok text-brand-ink" : "border-muted bg-surface hover:border-ink"
                }`}
              >
                {checked && <Check className="size-3.5" strokeWidth={3} />}
              </button>
              <div className="min-w-0 flex-1">
                <p className={`text-sm font-medium ${checked ? "text-muted line-through decoration-muted/60" : ""}`}>
                  <span className="mr-1.5 font-mono text-xs font-bold text-muted">{i + 1}.</span>
                  <Glossed text={step.title} />
                </p>
                {step.text && (
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    <Glossed text={step.text} />
                  </p>
                )}
                {step.command && <CommandBox command={step.command} />}
                {step.copyText && (
                  <div className="mt-2 flex items-start gap-2 rounded-lg border border-border bg-surface-2 py-1.5 pl-3 pr-1.5">
                    <p className="flex-1 py-0.5 text-xs leading-relaxed">{step.copyText}</p>
                    <CopyButton text={step.copyText} label="Copy text" />
                  </div>
                )}
                {step.link && step.link.href === "#explainer" && onShowExplainer ? (
                  <button
                    type="button"
                    onClick={onShowExplainer}
                    className="mt-2 inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-brand-text hover:underline"
                  >
                    {step.link.label}
                  </button>
                ) : step.link && (
                  <a
                    href={step.link.href}
                    {...(step.link.external ? { target: "_blank", rel: "noreferrer" } : {})}
                    className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-brand-text hover:underline"
                  >
                    {step.link.label}
                    {step.link.external && <ExternalLink className="size-3" />}
                  </a>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
