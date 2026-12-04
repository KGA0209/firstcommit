import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";

// Onboarding has no app shell yet: just the logo and the mode toggle.
export default function OnboardingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh">
      <header className="flex h-14 items-center justify-between border-b border-border bg-surface px-4">
        <Logo size={24} />
        <ThemeToggle />
      </header>
      <main>{children}</main>
    </div>
  );
}
