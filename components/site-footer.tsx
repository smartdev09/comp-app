import Link from "next/link";

const LINKS = [
  { label: "How it works", href: "#" },
  { label: "Privacy", href: "#" },
  { label: "Terms", href: "#" },
  { label: "Contact", href: "#" },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-neutral-100 bg-white mt-auto">
      <div className="mx-auto max-w-5xl px-6 py-10">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          {/* Brand */}
          <div>
            <p className="text-sm font-semibold text-neutral-900 tracking-tight">SalaryPK</p>
            <p className="text-xs text-neutral-400 mt-1">Pakistan&apos;s verified salary database.</p>
          </div>

          {/* Links */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {LINKS.map(({ label, href }) => (
              <Link
                key={label}
                href={href}
                className="text-xs text-neutral-400 hover:text-neutral-700 transition-colors"
              >
                {label}
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-neutral-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <p className="text-xs text-neutral-400">© 2025 SalaryPK. All rights reserved.</p>
          <p className="text-xs text-neutral-400">
            Built for Pakistani professionals. 🇵🇰
          </p>
        </div>
      </div>
    </footer>
  );
}
