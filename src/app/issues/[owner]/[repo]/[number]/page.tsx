import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft, ExternalLink, Sparkles } from "lucide-react";
import { buttonClass, Skeleton } from "@/components/ui";

export const metadata: Metadata = { title: "Issue" };

// Phase 1 placeholder. The AI explainer, PR checklist and Ask AI arrive in Phase 2.
async function IssuePlaceholder({ params }: { params: Promise<{ owner: string; repo: string; number: string }> }) {
  const { owner, repo, number } = await params;
  const url = `https://github.com/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/issues/${encodeURIComponent(number)}`;
  return (
    <>
      <p className="font-mono text-sm text-muted">
        {owner}/{repo} <span className="text-fg">#{number}</span>
      </p>
      <div className="mt-6 flex flex-col items-center rounded-2xl border border-dashed border-border-strong bg-surface/50 px-6 py-14 text-center">
        <span className="grid size-12 place-items-center rounded-full bg-primary/10 text-primary">
          <Sparkles className="size-5" />
        </span>
        <h1 className="mt-5 text-2xl font-semibold tracking-tight">AI explainer coming next</h1>
        <p className="mt-2 max-w-md text-muted">
          Soon this page will explain the issue in simple words, give you a first-PR checklist and let you ask questions.
        </p>
        <a href={url} target="_blank" rel="noreferrer" className={buttonClass("primary", "md", "mt-7")}>
          Open on GitHub <ExternalLink className="size-4" />
        </a>
      </div>
    </>
  );
}

export default function IssuePage(props: PageProps<"/issues/[owner]/[repo]/[number]">) {
  return (
    <div className="animate-page mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-12">
      <Link href="/issues" className={buttonClass("ghost", "sm", "-ml-3 mb-6")}>
        <ArrowLeft className="size-4" /> Back to issues
      </Link>
      <Suspense fallback={<Skeleton className="h-64 w-full rounded-2xl" />}>
        <IssuePlaceholder params={props.params} />
      </Suspense>
    </div>
  );
}
