import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { Navbar, NavbarFallback } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { InlineScript } from "@/components/InlineScript";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "FirstCommit: from zero to merged",
    template: "%s · FirstCommit",
  },
  description:
    "FirstCommit finds GitHub issues that match your skills and guides you until your pull request is merged.",
};

export const viewport: Viewport = {
  themeColor: "#0B0D12",
};

// Applies the saved theme before the first paint (dark is the default).
const themeScript = `try{if(JSON.parse(localStorage.getItem("fc_theme"))==="light")document.documentElement.classList.add("light")}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full`}
      suppressHydrationWarning
    >
      <head>
        <InlineScript html={themeScript} />
      </head>
      <body className="flex min-h-full flex-col">
        <Providers>
          <Suspense fallback={<NavbarFallback />}>
            <Navbar />
          </Suspense>
          <main className="flex-1">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
