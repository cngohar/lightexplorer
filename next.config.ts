import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  reactStrictMode: true,
  // Dev only: the Arena/E2B preview proxies this server under
  // https://3000-<sandbox-id>.e2b.app. Next 16 blocks cross-origin /_next/*
  // dev resources by default, which left the browser on the server-rendered
  // fallback page (no hydration, no WebGL app). Wildcard per Next's matcher.
  allowedDevOrigins: ["**.e2b.app"],
};

export default nextConfig;
