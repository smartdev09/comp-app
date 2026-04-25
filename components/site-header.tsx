import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AuthNav } from "@/components/auth-nav";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-neutral-100 bg-white/90 backdrop-blur-sm">
      <div className="mx-auto max-w-5xl px-6 h-14 flex items-center justify-between">
        <Link href="/" className="text-sm font-semibold tracking-tight text-neutral-900">
          SalaryPK
        </Link>
        <nav className="flex items-center gap-1">
          <Suspense fallback={<div className="w-16 h-7 rounded-md bg-neutral-100 animate-pulse" />}>
            <AuthNav />
          </Suspense>
          <Link
            href="/submit"
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-sm font-semibold bg-neutral-900 text-white rounded-lg hover:bg-neutral-700 transition-colors"
          >
            Submit salary <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </nav>
      </div>
    </header>
  );
}
