import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Boshqa dev/build jarayoni bilan to‘qnashmaslik uchun: NEXT_DIST_DIR=.next-alt npm run dev
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // Docker/serverga joylash uchun mustaqil (standalone) build
  output: "standalone",
  serverExternalPackages: [],
  eslint: { ignoreDuringBuilds: true },
};

export default nextConfig;
