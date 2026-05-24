import Link from "next/link";
import { ArrowLeft, ShieldCheck, CheckCircle2, KeyRound } from "lucide-react";

import { GoogleAuthButton } from "@/components/google-auth-button";
import { SiteFooter } from "@/components/site-footer";
import { SITE_NAME } from "@/lib/brand";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;

  return (
    <div className="min-h-screen bg-[#f5f4ed] flex flex-col">
      {/* Header — same max-w and px as site header */}
      <header className="border-b border-neutral-100">
        <div className="mx-auto max-w-5xl px-6 h-14 flex items-center justify-between">
          <Link href="/" className="text-sm font-semibold tracking-tight text-neutral-900">
            {SITE_NAME}
          </Link>
          <Link
            href="/"
            className="flex items-center gap-1.5 text-sm text-neutral-400 hover:text-neutral-700 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> back
          </Link>
        </div>
      </header>

      {/* Content */}
      <div className="flex-1 flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-[360px]">

          {/* Logo mark */}
          <div className="mb-8 text-center">
            {/* <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#E4FF70] mb-4">
              <span className="text-neutral-900 text-xs font-bold">s</span>
            </div> */}
            <h1 className="text-xl font-semibold text-neutral-900 tracking-tight">
              welcome to {SITE_NAME}
            </h1>
            <p className="text-sm text-neutral-400 mt-1.5">
              sign in to view or submit salaries
            </p>
          </div>

          {/* Auth card */}
          <div className="border border-neutral-200 rounded-xl p-5 bg-white shadow-sm mb-4">
            <GoogleAuthButton next={next} />
          </div>

          {/* Trust */}
          <div className="space-y-2.5 border border-neutral-100 rounded-xl p-4 bg-neutral-50">
            {[
              { icon: ShieldCheck, text: "salary slips reviewed privately, never shared publicly" },
              { icon: CheckCircle2, text: "every submission verified by our team before publishing" },
              { icon: KeyRound, text: "one submission unlocks full access for 12 months" },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-start gap-2.5">
                <Icon className="w-3.5 h-3.5 text-neutral-400 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-neutral-500 leading-relaxed">{text}</p>
              </div>
            ))}
          </div>

          <p className="text-center text-[11px] text-neutral-400 mt-5 leading-relaxed">
            by signing in you agree to our{" "}
            <Link href="#" className="underline underline-offset-2 hover:text-neutral-700">terms</Link>
            {" "}and{" "}
            <Link href="#" className="underline underline-offset-2 hover:text-neutral-700">privacy policy</Link>.
          </p>
        </div>
      </div>

      <SiteFooter />
    </div>
  );
}
