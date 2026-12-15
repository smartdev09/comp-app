import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { SITE_NAME, SITE_URL, DEFAULT_OG_IMAGE } from "@/lib/brand";
import { BLOG_POSTS } from "@/lib/blog-data";

const PAGE_URL = `${SITE_URL}/blog`;
const TITLE = `Blog — ${SITE_NAME}`;
const DESCRIPTION =
  "Practical guides on salaries, tax, and navigating the Pakistani tech industry.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PAGE_URL },
  robots: { index: true, follow: true },
  openGraph: { images: [DEFAULT_OG_IMAGE], title: TITLE, description: DESCRIPTION, url: PAGE_URL, type: "website" },
  twitter: { images: [DEFAULT_OG_IMAGE.url], card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

export default function BlogIndexPage() {
  return (
    <div className="min-h-screen bg-[#f5f4ed] text-neutral-900 flex flex-col">
      <SiteHeader />

      <section className="w-full pt-12 pb-8">
        <div className="mx-auto max-w-3xl px-6">
          <nav className="flex items-center gap-1.5 text-xs text-neutral-400 mb-4">
            <Link href="/" className="hover:text-neutral-700 transition-colors">home</Link>
            <span>/</span>
            <span className="text-neutral-600">blog</span>
          </nav>
          <h1 className="text-4xl font-bold tracking-tight text-neutral-900">Blog</h1>
          <p className="text-neutral-500 mt-2 text-sm">
            Practical guides on salaries, tax, and navigating the Pakistani tech industry.
          </p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-3xl px-6 pb-20 flex-1">
        <div className="space-y-4">
          {BLOG_POSTS.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="block group"
            >
              <article className="rounded-xl border border-neutral-200 bg-[#fcfcfa]/60 px-6 py-5 hover:border-neutral-300 hover:bg-[#fcfcfa] transition-all">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-[#E4FF70] text-neutral-800">
                    {post.category}
                  </span>
                  <span className="text-xs text-neutral-400">{post.readingTime}</span>
                </div>
                <h2 className="text-lg font-semibold text-neutral-900 leading-snug group-hover:text-neutral-700 transition-colors">
                  {post.title}
                </h2>
                <p className="text-sm text-neutral-500 mt-1.5 leading-relaxed line-clamp-2">
                  {post.description}
                </p>
                <p className="text-xs text-neutral-400 mt-3">
                  {new Date(post.publishedAt).toLocaleDateString("en-PK", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </p>
              </article>
            </Link>
          ))}
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
