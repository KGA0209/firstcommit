import type { Metadata, Viewport } from "next";
import { DM_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { InlineScript } from "@/components/InlineScript";
import { THEME_SCRIPT } from "@/lib/themeScript";

// Body/UI text
const dmSans = DM_Sans({ variable: "--font-dm-sans", subsets: ["latin"] });
// Headings, logo, labels, code
const jetbrainsMono = JetBrains_Mono({ variable: "--font-jetbrains-mono", subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });

// Full site address, so link previews (OG image) work when the app is shared.
// SITE_URL is optional; on Replit we fall back to the app's own domain.
const siteUrl = process.env.SITE_URL || (process.env.REPLIT_DOMAINS ? `https://${process.env.REPLIT_DOMAINS.split(",")[0]}` : undefined);

export const metadata: Metadata = {
  metadataBase: siteUrl ? new URL(siteUrl) : undefined,
  title: {
    default: "FirstCommit: from zero to merged",
    template: "%s · FirstCommit",
  },
  description:
    "FirstCommit finds GitHub issues that match your skills and guides you until your pull request is merged.",
  applicationName: "FirstCommit",
  openGraph: {
    title: "FirstCommit: from zero to merged",
    description: "Find GitHub issues that fit your skills. AI explains, you write the code.",
    siteName: "FirstCommit",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

// Browser UI color = the page background of each mode (Oat / Roast).
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#e6dbc7" },
    { media: "(prefers-color-scheme: dark)", color: "#342c27" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${dmSans.variable} ${jetbrainsMono.variable} h-full`} suppressHydrationWarning>
      <head>
        {/* Sets data-theme (saved choice or system) before the first paint: no flash */}
        <InlineScript html={THEME_SCRIPT} />
      </head>
      <body className="min-h-full">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
