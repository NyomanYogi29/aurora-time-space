import type { MetadataRoute } from "next";
import { clientEnv } from "@aurora/env/client";
import type { ApiSuccessResponse } from "@aurora/types";

async function fetchApprovedSpaceSlugs(): Promise<string[]> {
  try {
    const res = await fetch(
      `${clientEnv.NEXT_PUBLIC_API_URL}/api/spaces/slugs`,
      { cache: "no-store" },
    );
    if (!res.ok) return [];
    const json = (await res.json()) as ApiSuccessResponse<string[]>;
    return json.data ?? [];
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = clientEnv.NEXT_PUBLIC_SITE_URL.replace(/\/+$/, "");
  const slugs = await fetchApprovedSpaceSlugs();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${baseUrl}/spaces`,
      changeFrequency: "daily",
      priority: 0.9,
    },
  ];

  const spaceRoutes: MetadataRoute.Sitemap = slugs.map((slug) => ({
    url: `${baseUrl}/spaces/${encodeURIComponent(slug)}`,
    changeFrequency: "daily",
    priority: 0.8,
  }));

  return [...staticRoutes, ...spaceRoutes];
}
