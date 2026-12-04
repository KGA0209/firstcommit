import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Replit's preview runs `npm run dev` on a *.replit.dev address. Next blocks dev-only
  // files from other addresses unless they are listed here (only affects `next dev`).
  allowedDevOrigins: ["**.replit.dev", "**.repl.co"],
  // The Glossary page is now called "Learn". Old links still work.
  async redirects() {
    return [{ source: "/glossary", destination: "/learn", permanent: true }];
  },
  images: {
    // GitHub avatars (user + repo owner images)
    remotePatterns: [{ protocol: "https", hostname: "avatars.githubusercontent.com" }],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
