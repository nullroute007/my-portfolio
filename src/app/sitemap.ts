import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { tools } from "@/constants/tools";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: siteConfig.url, lastModified: now, changeFrequency: "weekly", priority: 1 },
    ...tools.map((t) => ({
      url: `${siteConfig.url}/tools/${t.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.9,
    })),
  ];
}