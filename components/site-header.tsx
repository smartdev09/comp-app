import { Suspense } from "react";
import Link from "next/link";
import { SITE_NAME } from "@/lib/brand";
import { AuthNav } from "@/components/auth-nav";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-neutral-100 bg-white/90 backdrop-blur-sm">
      <div className="mx-auto max-w-5xl px-6 h-14 flex items-center justify-between">
        <Link href="/" className="text-sm font-semibold tracking-tight text-neutral-900">
          {SITE_NAME}
        </Link>
        <nav className="flex items-center gap-1">
          <Suspense fallback={<div className="w-16 h-7 rounded-md bg-neutral-100 animate-pulse" />}>
            <AuthNav />
          </Suspense>
        </nav>
      </div>
    </header>
  );
}
