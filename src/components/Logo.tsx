import Link from "next/link";

// The FirstCommit logo mark ("Start cursor"): a terminal frame with a prompt ">",
// the orange dot is your first commit sitting at the cursor, and two faint dots
// are the path ahead. Built from brand/logo-mark-light.svg, but it uses CSS
// variables (--ink, --brand) so the same mark works in light and dark mode.
// The frame stroke stays 2.2 (in a 48px box) at every size.

export function LogoMark({
  size = 24,
  blink = false,
  className = "",
  title,
}: {
  size?: number;
  /** Blink the cursor dot (used as the loading animation). */
  blink?: boolean;
  className?: string;
  title?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      className={`shrink-0 ${className}`}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <rect x="3" y="8.5" width="42" height="31" rx="9.5" stroke="var(--ink)" strokeWidth="2.2" />
      <path d="M12 19L17 24L12 29" stroke="var(--ink)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="32.5" cy="24" r="1.5" fill="var(--ink)" opacity=".5" />
      <circle cx="38" cy="24" r="1.5" fill="var(--ink)" opacity=".3" />
      <circle cx="25" cy="24" r="4.6" fill="var(--brand)" className={blink ? "fc-blink" : undefined} />
    </svg>
  );
}

/** "First" in ink + "Commit" in brand orange, JetBrains Mono 800. Always one word. */
export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`font-mono font-extrabold tracking-[-0.6px] text-ink ${className}`}>
      First<span className="text-brand">Commit</span>
    </span>
  );
}

/** Logo mark + wordmark, linking home. */
export function Logo({
  size = 24,
  href = "/",
  className = "",
  textClassName = "text-[17px]",
  hideTextOnMobile = false,
}: {
  size?: number;
  href?: string;
  className?: string;
  textClassName?: string;
  hideTextOnMobile?: boolean;
}) {
  return (
    <Link href={href} aria-label="FirstCommit home" className={`inline-flex shrink-0 items-center gap-2 rounded-md ${className}`}>
      <LogoMark size={size} />
      <Wordmark className={`${textClassName} ${hideTextOnMobile ? "hidden sm:inline" : ""}`} />
    </Link>
  );
}

/** Loading state: the logo with a blinking cursor dot + an optional line of text. */
export function CursorLoader({ label = "Loading…", size = 40, className = "" }: { label?: string; size?: number; className?: string }) {
  return (
    <div role="status" className={`flex flex-col items-center justify-center gap-3 py-10 text-center ${className}`}>
      <LogoMark size={size} blink />
      {label && <p className="text-sm text-muted">{label}</p>}
    </div>
  );
}

/** Small inline blinking dot (for "AI is thinking…" lines and the terminal). */
export function CursorDot({ className = "" }: { className?: string }) {
  return <span aria-hidden="true" className={`fc-blink inline-block size-2.5 shrink-0 rounded-full bg-brand align-middle ${className}`} />;
}
