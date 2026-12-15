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
    { data: latestByCompany },
    { data: latestByRole },
  ] = await Promise.all([
    supabase.from("companies").select("slug, created_at, id"),
    supabase.from("roles").select("slug, created_at, id"),
    supabase.from("industries").select("slug, created_at"),
    supabase.from("salary_submissions").select("company_id, created_at").eq("status", "approved").order("created_at", { ascending: false }),
    supabase.from("salary_submissions").select("role_id, created_at").eq("status", "approved").order("created_at", { ascending: false }),
  ]);

  // Build latest submission date maps
  const companyLatest = new Map<string, string>();
  for (const s of latestByCompany ?? []) {
    if (s.company_id && !companyLatest.has(s.company_id)) {
      companyLatest.set(s.company_id, s.created_at);
    }
  }
  const roleLatest = new Map<string, string>();
  for (const s of latestByRole ?? []) {
    if (s.role_id && !roleLatest.has(s.role_id)) {
      roleLatest.set(s.role_id, s.created_at);
    }
  }

  const { BLOG_POSTS } = await import("@/lib/blog-data");

  const blogRoutes: MetadataRoute.Sitemap = BLOG_POSTS.map((p) => ({
    url: `${SITE_URL}/blog/${p.slug}`,
    lastModified: p.publishedAt,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: SITE_URL, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/layoffs`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/companies`, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/roles`, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/blog`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_URL}/compare`, changeFrequency: "monthly", priority: 0.7 },
  ];

  // Only list pages that have approved salaries; empty pages are thin content.
  const companyRoutes: MetadataRoute.Sitemap = (companies ?? []).filter((c) => companyLatest.has(c.id)).map((c) => ({
    url: `${SITE_URL}/companies/${c.slug}`,
    lastModified: companyLatest.get(c.id) ?? c.created_at,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const roleRoutes: MetadataRoute.Sitemap = (roles ?? []).filter((r) => roleLatest.has(r.id)).map((r) => ({
    url: `${SITE_URL}/roles/${r.slug}`,
    lastModified: roleLatest.get(r.id) ?? r.created_at,
    changeFrequency: "weekly",
    priority: 0.9,
  }));

  const industryRoutes: MetadataRoute.Sitemap = (industries ?? []).map((i) => ({
    url: `${SITE_URL}/industries/${i.slug}`,
    lastModified: i.created_at,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...blogRoutes, ...roleRoutes, ...companyRoutes, ...industryRoutes];
}
