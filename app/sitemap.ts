import type { MetadataRoute } from "next";
import { createStaticClient } from "@/lib/supabase/server";
import { SITE_URL } from "@/lib/brand";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = createStaticClient();

  const [
    { data: companies },
    { data: roles },
    { data: industries },
  ] = await Promise.all([
    supabase.from("companies").select("slug, created_at"),
    supabase.from("roles").select("slug, created_at"),
    supabase.from("industries").select("slug, created_at"),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${SITE_URL}/layoffs`,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/submit`,
      changeFrequency: "monthly",
      priority: 0.6,
    },
  ];

  const companyRoutes: MetadataRoute.Sitemap = (companies ?? []).map((c) => ({
    url: `${SITE_URL}/companies/${c.slug}`,
    lastModified: c.created_at,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const roleRoutes: MetadataRoute.Sitemap = (roles ?? []).map((r) => ({
    url: `${SITE_URL}/roles/${r.slug}`,
    lastModified: r.created_at,
    changeFrequency: "weekly",
    priority: 0.9,
  }));

  const industryRoutes: MetadataRoute.Sitemap = (industries ?? []).map((i) => ({
    url: `${SITE_URL}/industries/${i.slug}`,
    lastModified: i.created_at,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...roleRoutes, ...companyRoutes, ...industryRoutes];
}
