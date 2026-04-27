import { Suspense } from "react";
import Link from "next/link";
import { SITE_NAME } from "@/lib/brand";
import { AuthNav } from "@/components/auth-nav";
import { ArrowRight } from "lucide-react";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-neutral-100 bg-white/90 backdrop-blur-sm">
      <div className="mx-auto max-w-5xl px-6 h-14 flex items-center justify-between">
        <Link href="/" className="text-sm font-semibold tracking-tight text-neutral-900">
          {SITE_NAME}
        </Link>
        <nav className="flex items-center gap-1">
        <div className="">
            <Link
              href="/layoffs"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#b3c953] bg-white text-sm text-black hover:border-neutral-400 hover:text-neutral-900 transition-all group"
            >
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse flex-shrink-0" />
              Pakistan Layoffs Tracker
              <ArrowRight className="w-3.5 h-3.5 text-neutral-400 group-hover:text-neutral-700 transition-colors" />
            </Link>
          </div>
          <Link href="/companies" className="hidden sm:block text-sm text-neutral-500 hover:text-neutral-900 px-3 py-1.5 rounded-md hover:bg-neutral-100 transition-colors">
            Companies
          </Link>
          <Link href="/roles" className="hidden sm:block text-sm text-neutral-500 hover:text-neutral-900 px-3 py-1.5 rounded-md hover:bg-neutral-100 transition-colors">
            Roles
          </Link>
          <Suspense fallback={<div className="w-16 h-7 rounded-md bg-neutral-100 animate-pulse" />}>
            <AuthNav />
          </Suspense>
        </nav>
      </div>
    </header>
  );
}
