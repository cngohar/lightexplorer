import type { MetadataRoute } from "next";
import { LIGHT_EXPLORER_SEO } from "@/data/seo";

/**
 * Single-entry sitemap for the one user-visible experience (sandbox route
 * constraint). URL is the locked canonical from the SEO data contract.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: LIGHT_EXPLORER_SEO.canonical,
      lastModified: new Date(LIGHT_EXPLORER_SEO.modifiedAt),
      changeFrequency: "monthly",
      priority: 0.8,
    },
  ];
}
