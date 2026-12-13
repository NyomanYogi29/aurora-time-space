import type { MetadataRoute } from "next";
import { clientEnv } from "@aurora/env/client";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = clientEnv.NEXT_PUBLIC_SITE_URL.replace(/\/+$/, "");

  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/spaces", "/spaces/"],
      disallow: ["/admin", "/vendor", "/dashboard", "/profile", "/api"],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
