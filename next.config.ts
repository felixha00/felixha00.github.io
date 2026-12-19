import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  // NOTE: this machine's Tailscale address, so other devices on the tailnet can use the dev server with hot reload.
  allowedDevOrigins: ["100.72.3.3"],
  experimental: {
    // Keeps `next dev` from adding instructions to AGENTS.md that tell coding agents to act on upgrade reminders.
    agentUpgrade: false,
  },
  outputFileTracingIncludes: {
    '/studio/**': ['./node_modules/geist/dist/**'],
  },
  turbopack: {
    root: path.resolve(__dirname),
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.sanity.io",
      },
      {
        protocol: "https",
        hostname: "raw.githubusercontent.com"
      }
    ],
  }
};

export default nextConfig;
