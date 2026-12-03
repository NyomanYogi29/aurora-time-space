import type { NextConfig } from "next";
import { getEnvOrDefault } from "@aurora/env";

const nextConfig: NextConfig = {
  /* config options here */
  transpilePackages: ["@aurora/ui", "@aurora/env"],
  env: {
    NEXT_PUBLIC_API_URL: getEnvOrDefault(
      "NEXT_PUBLIC_API_URL",
      "http://localhost:3001",
    ),
  },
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
};

export default nextConfig;
