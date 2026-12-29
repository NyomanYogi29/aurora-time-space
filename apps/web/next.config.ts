import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { getEnvOrDefault } from "@aurora/env";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  transpilePackages: ["@aurora/ui", "@aurora/env"],
  env: {
    NEXT_PUBLIC_API_URL: getEnvOrDefault(
      "NEXT_PUBLIC_API_URL",
      "http://localhost:3001",
    ),
    NEXT_PUBLIC_SITE_URL: getEnvOrDefault(
      "NEXT_PUBLIC_SITE_URL",
      "http://localhost:3000",
    ),
    NEXT_PUBLIC_MIDTRANS_CLIENT_KEY: getEnvOrDefault(
      "NEXT_PUBLIC_MIDTRANS_CLIENT_KEY",
      "",
    ),
    NEXT_PUBLIC_DEMO_MODE: getEnvOrDefault("NEXT_PUBLIC_DEMO_MODE", "true"),
  },
  cacheComponents: true,
  experimental: {
    instantInsights: {
      validationLevel: "manual-warning",
    },
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
      {
        protocol: "https",
        hostname: "**.aws.neon.tech",
      },
    ],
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

export default withNextIntl(nextConfig);