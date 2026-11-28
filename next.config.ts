import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // Dev-only "instant" validation currently fails on "/" because Next can't find its own
    // PlaceValidationBoundaryBelowThisLevel module in the client manifest (pnpm layout).
    // Every route here is static, so only validate segments that export `instant` explicitly.
    instantInsights: {
      validationLevel: "manual-warning",
    },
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
