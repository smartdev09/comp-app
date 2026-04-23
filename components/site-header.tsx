import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-neutral-100 bg-white/90 backdrop-blur-sm">
      <div className="mx-auto max-w-5xl px-6 h-14 flex items-center justify-between">
        <Link href="/" className="text-sm font-semibold tracking-tight text-neutral-900">
          SalaryPK
        </Link>
        <nav className="flex items-center gap-1">
          <Link
            href="/auth/login"
            className="px-3 py-1.5 text-sm text-neutral-500 hover:text-neutral-900 transition-colors rounded-md hover:bg-neutral-50"
          >
            Sign in
          </Link>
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
