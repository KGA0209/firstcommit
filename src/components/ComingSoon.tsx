import Link from "next/link";
import { Hammer } from "lucide-react";
import { buttonClass } from "./ui";

// Placeholder for pages that are built in a later phase.
export function ComingSoon({ title, text }: { title: string; text: string }) {
  return (
    <div className="animate-page mx-auto max-w-2xl px-4 py-20 sm:px-6">
      <div className="flex flex-col items-center rounded-2xl border border-dashed border-border-strong bg-surface/50 px-6 py-16 text-center">
        <span className="grid size-12 place-items-center rounded-full bg-primary/10 text-primary">
          <Hammer className="size-5" />
        </span>
        <h1 className="mt-5 text-2xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-2 max-w-md text-muted">{text}</p>
        <Link href="/issues" className={buttonClass("primary", "md", "mt-7")}>
          Browse issues
        </Link>
      </div>
    </div>
  );
}
