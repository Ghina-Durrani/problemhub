import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Small self-contained server for the Docker image (.next/standalone/server.js).
  output: "standalone",
  poweredByHeader: false,
  // Next 16 caching model: data is dynamic by default; public pages opt in with "use cache" + cacheLife.
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Security headers + CSP are added in Phase 8 (Hardening).
};

export default nextConfig;
