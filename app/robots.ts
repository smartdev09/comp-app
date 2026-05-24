import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/brand";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/companies", "/roles", "/industries", "/submit", "/llms.txt"],
        disallow: ["/admin/", "/api/", "/auth/", "/profile/"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    // LLM / AI agent guidance — see /llms.txt
    // Structured salary data available at /companies/{slug}/data.md and /roles/{slug}/data.md
  };
}
