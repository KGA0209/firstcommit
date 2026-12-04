import Link from "next/link";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="space-y-2">
          <Logo />
          <p className="text-sm text-muted">From zero to merged.</p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
          <Link href="/issues" className="hover:text-fg">Issues</Link>
          <Link href="/projects" className="hover:text-fg">Projects</Link>
          <Link href="/journey" className="hover:text-fg">Journey</Link>
          <Link href="/glossary" className="hover:text-fg">Glossary</Link>
        </nav>
      </div>
      <div className="border-t border-border">
        <p className="mx-auto max-w-6xl px-4 py-5 text-xs text-muted sm:px-6">
          Built by <span className="text-fg">Fivestack</span> for CoNSTruct 2.0
        </p>
      </div>
    </footer>
  );
}
