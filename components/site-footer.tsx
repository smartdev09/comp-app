import { SITE_NAME } from "@/lib/brand";

export function SiteFooter() {
  return (
    <footer className="border-t border-neutral-200 bg-[#f5f4ed] mt-auto">
      <div className="mx-auto max-w-5xl px-6 py-10">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          {/* Brand */}
          <div>
            <p className="text-sm font-semibold text-neutral-900 tracking-tight">{SITE_NAME}</p>
          </div>

         
        </div>

        <div className="mt-8 pt-6 border-t border-neutral-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <p className="text-xs text-neutral-400">© 2026 takhleeq. all rights reserved.</p>
          <p className="text-xs text-neutral-400">
            built for pakistani professionals. 🇵🇰
          </p>
        </div>
      </div>
    </footer>
  );
}
