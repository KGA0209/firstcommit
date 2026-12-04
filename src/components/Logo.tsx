import Link from "next/link";

// "FirstCommit" with a green "Commit" and a small commit-node mark.
export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/"
      className={`group inline-flex items-center gap-2 rounded-md font-semibold tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${className}`}
      aria-label="FirstCommit home"
    >
      <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
        <line x1="2" y1="12" x2="8" y2="12" stroke="var(--border-strong)" strokeWidth="2" strokeLinecap="round" />
        <line x1="16" y1="12" x2="22" y2="12" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" />
        <circle cx="12" cy="12" r="4" fill="none" stroke="var(--primary)" strokeWidth="2.25" />
        <circle cx="12" cy="12" r="1.25" fill="var(--primary)" className="transition-transform group-hover:scale-125 origin-center" />
      </svg>
      <span className="text-[17px]">
        First<span className="text-primary">Commit</span>
      </span>
    </Link>
  );
}
