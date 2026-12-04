"use client";

import { useSearchParams } from "next/navigation";
import { Info } from "lucide-react";

// Friendly message when someone is sent here from a page that needs a profile.
export function NeedProfileNote() {
  const params = useSearchParams();
  if (params.get("from") !== "issues") return null;
  return (
    <p className="mb-6 flex items-start gap-2.5 rounded-lg border border-transparent bg-ai-soft px-3.5 py-3 text-sm">
      <Info className="mt-0.5 size-4 shrink-0 text-ai-text" />
      <span>
        First, tell us a bit about yourself so we can show issues that fit you. Or go back and press{" "}
        <span className="font-medium">Try the demo</span>.
      </span>
    </p>
  );
}
