import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { SITE_NAME, SITE_URL, DEFAULT_OG_IMAGE } from "@/lib/brand";
import { getBlogPost } from "@/lib/blog-data";
import { TaxArticle } from "./tax-article";
import { jsonLd } from "@/lib/seo";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) return {};

  const pageUrl = `${SITE_URL}/blog/${slug}`;
  return {
    title: `${post.title} — ${SITE_NAME}`,
    description: post.description,
    alternates: { canonical: pageUrl },
    robots: {
      index: true,
      follow: true,
      noarchive: true,
      "max-snippet": 160,
      "max-image-preview": "large",
    },
    openGraph: {
      images: [DEFAULT_OG_IMAGE],
      title: post.title,
      description: post.description,
      url: pageUrl,
      type: "article",
      publishedTime: post.publishedAt,
    },
    twitter: {
      images: [DEFAULT_OG_IMAGE.url],
      card: "summary_large_image",
      title: post.title,
      description: post.description,
    },
  };
}

export async function generateStaticParams() {
  const { BLOG_POSTS } = await import("@/lib/blog-data");
  return BLOG_POSTS.map((p) => ({ slug: p.slug }));
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) notFound();

  const pageUrl = `${SITE_URL}/blog/${slug}`;

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "blog", item: `${SITE_URL}/blog` },
      { "@type": "ListItem", position: 3, name: post.title, item: pageUrl },
    ],
  };

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.description,
    datePublished: post.publishedAt,
    publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
    url: pageUrl,
  };

  return (
    <div className="min-h-screen bg-[#f5f4ed] text-neutral-900 flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(articleJsonLd) }}
      />

      <SiteHeader />

      <article className="mx-auto w-full max-w-3xl px-6 pt-12 pb-20 flex-1">
        <nav className="flex items-center gap-1.5 text-xs text-neutral-400 mb-6">
          <Link href="/" className="hover:text-neutral-700 transition-colors">home</Link>
          <span>/</span>
          <Link href="/blog" className="hover:text-neutral-700 transition-colors">blog</Link>
          <span>/</span>
          <span className="text-neutral-600 truncate max-w-[200px]">{post.title.slice(0, 40)}…</span>
        </nav>

        <div className="flex items-center gap-2 mb-4">
          <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-[#E4FF70] text-neutral-800">
            {post.category}
          </span>
          <span className="text-xs text-neutral-400">{post.readingTime}</span>
          <span className="text-xs text-neutral-300">·</span>
          <time className="text-xs text-neutral-400" dateTime={post.publishedAt}>
            {new Date(post.publishedAt).toLocaleDateString("en-PK", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </time>
        </div>

        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-neutral-900 leading-[1.15] mb-8">
          {post.title}
        </h1>

        <TaxArticle />
      </article>

      <SiteFooter />
    </div>
  );
}
