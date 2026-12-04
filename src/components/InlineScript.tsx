"use client";

// Runs a tiny script before the page paints (used to apply the saved theme
// without a flash). Pattern from the Next.js "preventing flash" guide.
export function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
