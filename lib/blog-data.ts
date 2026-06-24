export interface BlogPost {
  slug: string;
  title: string;
  description: string;
  publishedAt: string;
  readingTime: string;
  category: string;
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "tax-adjustment-guide-pakistan-engineers",
    title: "The Rs. 20,000 I Almost Left Behind: A Pakistani Engineer's Guide to Tax Adjustments Through Your Employer",
    description:
      "Most salaried engineers at Pakistani IT companies are pre-paying tax on every card swipe, ATM withdrawal, and phone bill — and never claiming it back. Here's how to get it.",
    publishedAt: "2025-07-01",
    readingTime: "9 min read",
    category: "Finance",
  },
];

export function getBlogPost(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug);
}
