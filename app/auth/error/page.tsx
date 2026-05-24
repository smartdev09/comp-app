import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { SITE_NAME } from "@/lib/brand";
import { AuthErrorTracker } from "@/components/auth-error-tracker";

async function ErrorContent({
  searchParams,
}: {
  searchParams: Promise<{ error: string }>;
}) {
  const params = await searchParams;
  return (
    <p className="text-sm text-neutral-500">
      {params?.error ? `error: ${params.error}` : "an unspecified error occurred."}
    </p>
  );
}

export default function Page({
  searchParams,
}: {
  searchParams: Promise<{ error: string }>;
}) {
  return (
    <div className="min-h-screen bg-[#f5f4ed] flex flex-col">
      <header className="border-b border-neutral-100">
        <div className="mx-auto max-w-5xl px-6 h-14 flex items-center">
          <Link href="/" className="text-sm font-semibold tracking-tight text-neutral-900">
            {SITE_NAME}
          </Link>
        </div>
      </header>

      <div className="flex-1 flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-sm border border-neutral-200 rounded-xl p-6 bg-white shadow-sm">
          <Suspense fallback={null}>
            <AuthErrorTracker searchParams={searchParams} />
          </Suspense>
          <h1 className="text-lg font-semibold text-neutral-900 mb-2">something went wrong</h1>
          <Suspense fallback={<p className="text-sm text-neutral-400">loading…</p>}>
            <ErrorContent searchParams={searchParams} />
          </Suspense>
          <Link
            href="/auth/login"
            className="inline-flex items-center gap-1.5 mt-5 text-sm text-neutral-500 hover:text-neutral-900 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> back to sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
