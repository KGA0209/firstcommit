import { LanguageDot } from "@/components/ui";
import Image from "next/image";
import type { GithubUserResponse } from "@/lib/types";

// Card shown after we find the student's GitHub account.
export function GithubPreview({ data }: { data: GithubUserResponse }) {
  const max = Math.max(1, ...data.languages.map((l) => l.count));
  return (
    <div className="rounded-xl border border-border bg-bg/50 p-4">
      <div className="flex items-center gap-3">
        <Image
          src={data.avatarUrl}
          alt={`${data.login}'s avatar`}
          width={44}
          height={44}
          className="rounded-full border border-border"
          unoptimized // loads straight from GitHub (see Avatar in ui.tsx)
        />
        <div className="min-w-0">
          <p className="truncate font-medium">{data.name ?? data.login}</p>
          <p className="text-sm text-muted">
            @{data.login} · {data.publicRepos} public repo{data.publicRepos === 1 ? "" : "s"}
          </p>
        </div>
      </div>

      {data.languages.length > 0 ? (
        <div className="mt-4 space-y-2">
          <p className="text-xs font-medium uppercase tracking-wider text-muted">Top languages in your repos</p>
          {data.languages.map((l) => (
            <div key={l.name} className="flex items-center gap-3 text-sm">
              <span className="flex w-28 shrink-0 items-center gap-2">
                <LanguageDot name={l.name} />
                <span className="truncate">{l.name}</span>
              </span>
              <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-border">
                <span
                  className="block h-full rounded-full bg-primary/80"
                  style={{ width: `${(l.count / max) * 100}%` }}
                />
              </span>
              <span className="w-14 shrink-0 text-right font-mono text-xs text-muted">
                {l.count} repo{l.count === 1 ? "" : "s"}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-3 text-sm text-muted">
          No public repos with code yet. That&apos;s fine, everyone starts somewhere.
        </p>
      )}
    </div>
  );
}
