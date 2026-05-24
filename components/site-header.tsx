import { Suspense } from "react";
import Link from "next/link";
import { SITE_NAME } from "@/lib/brand";
import { AuthNav } from "@/components/auth-nav";
import { MobileNav } from "@/components/mobile-nav";
import { ArrowRight } from "lucide-react";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-neutral-200 bg-[#f5f4ed] backdrop-blur-sm">
      <div className="relative mx-auto max-w-5xl px-6 h-14 flex items-center justify-between">
        <Link href="/" className="text-sm font-semibold tracking-tight text-neutral-900">
          {SITE_NAME}
        </Link>

        {/* Desktop nav */}
        <nav className="hidden sm:flex items-center gap-1">
          <Link
            href="/layoffs"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full   text-sm text-black hover:border-neutral-400 hover:text-neutral-900 transition-all group"
          >
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse flex-shrink-0" />
             layoffs tracker
          </Link>
          <Link href="/companies" className="text-sm text-neutral-500 hover:text-neutral-900 px-3 py-1.5 rounded-md hover:bg-neutral-100 transition-colors">
            companies
          </Link>
          <Link href="/roles" className="text-sm text-neutral-500 hover:text-neutral-900 px-3 py-1.5 rounded-md hover:bg-neutral-100 transition-colors">
            roles
          </Link>
          <Suspense fallback={<div className="w-16 h-7 rounded-md bg-neutral-100 animate-pulse" />}>
            <AuthNav />
          </Suspense>
        </nav>

        {/* Mobile right side — AuthNav (server) + hamburger (client) */}
        <div className="flex sm:hidden items-center gap-2">
          <Suspense fallback={<div className="w-16 h-7 rounded-md bg-neutral-100 animate-pulse" />}>
            <AuthNav />
          </Suspense>
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
