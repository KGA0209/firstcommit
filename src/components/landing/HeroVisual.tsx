import { Check, GitMerge, GitPullRequest, MessageSquare, Sparkles, Star } from "lucide-react";

// Static illustration for the hero: a matched issue card + the journey to "merged".
export function HeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-md lg:max-w-none" aria-hidden="true">
      {/* glow */}
      <div className="absolute -inset-8 -z-10 rounded-[40px] bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--primary)_18%,transparent),transparent)]" />

      {/* Issue card */}
      <div className="rounded-xl border border-border-strong bg-surface p-5 shadow-2xl shadow-black/40">
        <div className="flex items-center justify-between text-xs text-muted">
          <span className="font-mono">weatherly/weatherly-cli</span>
          <span className="inline-flex items-center gap-1">
            <Star className="size-3.5" /> 1.2k
          </span>
        </div>
        <p className="mt-2 font-medium leading-snug">Docs: explain the --units flag in the README</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <span className="rounded-full border border-border px-2 py-0.5 text-[11px] text-muted">good first issue</span>
          <span className="rounded-full border border-border px-2 py-0.5 text-[11px] text-muted">documentation</span>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="inline-flex h-6 items-center gap-1.5 rounded-md border border-easy/30 bg-easy/10 px-2 text-xs font-medium text-easy">
            <span className="size-1.5 rounded-full bg-current" /> Easy
          </span>
          <span className="inline-flex h-6 items-center gap-1 rounded-md bg-accent/10 px-2 text-xs text-accent">
            <Sparkles className="size-3" /> Fits your level
          </span>
          <span className="inline-flex h-6 items-center rounded-md bg-primary/10 px-2 text-xs text-primary">
            Free to take
          </span>
          <span className="ml-auto inline-flex items-center gap-1 text-xs text-muted">
            <MessageSquare className="size-3.5" /> 2
          </span>
        </div>

        {/* AI explainer preview */}
        <div className="mt-4 rounded-lg border border-border bg-bg/60 p-3">
          <p className="flex items-center gap-1.5 text-xs font-medium text-fg">
            <Sparkles className="size-3.5 text-primary" /> In simple words
          </p>
          <div className="mt-2 space-y-1.5">
            <div className="h-2 w-[92%] rounded bg-border" />
            <div className="h-2 w-[78%] rounded bg-border" />
            <div className="h-2 w-[60%] rounded bg-border" />
          </div>
        </div>
      </div>

      {/* Journey graph */}
      <div className="relative mt-4 ml-6 rounded-xl border border-border bg-surface/80 p-4 backdrop-blur sm:ml-12">
        <ol className="space-y-3 text-sm">
          {[
            { label: "Profile created", done: true, icon: Check },
            { label: "Matched an Easy issue", done: true, icon: Check },
            { label: "Pull request opened", done: true, icon: GitPullRequest },
            { label: "Merged!", done: false, icon: GitMerge, highlight: true },
          ].map((step, i, arr) => (
            <li key={step.label} className="relative flex items-center gap-3">
              {i < arr.length - 1 && (
                <span className="absolute left-[11px] top-6 h-[calc(100%-4px)] w-0.5 bg-primary/40" />
              )}
              <span
                className={`relative grid size-6 place-items-center rounded-full border ${
                  step.highlight
                    ? "border-primary bg-primary text-primary-fg shadow-[0_0_20px_color-mix(in_oklab,var(--primary)_60%,transparent)]"
                    : "border-primary/50 bg-primary/10 text-primary"
                }`}
              >
                <step.icon className="size-3.5" />
              </span>
              <span className={step.highlight ? "font-semibold text-primary" : "text-muted"}>{step.label}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
