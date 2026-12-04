import Link from "next/link";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-[1180px] flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="space-y-2">
          <Logo size={26} />
          <p className="text-sm text-muted">From zero to merged.</p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
          <Link href="/home" className="hover:text-ink">Home</Link>
          <Link href="/issues" className="hover:text-ink">Issues</Link>
          <Link href="/projects" className="hover:text-ink">Projects</Link>
          <Link href="/journey" className="hover:text-ink">Journey</Link>
          <Link href="/learn" className="hover:text-ink">Learn</Link>
        </nav>
      </div>
      <div className="border-t border-border">
        <p className="mx-auto max-w-[1180px] px-4 py-5 text-xs text-muted sm:px-6">
          Built by <span className="font-semibold text-ink">Fivestack</span> for CoNSTruct 2.0
        </p>
      </div>
    </footer>
  );
}
