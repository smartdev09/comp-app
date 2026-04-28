"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Menu, X } from "lucide-react";

export function MobileNav() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="Toggle menu"
        className="p-1.5 rounded-md hover:bg-neutral-100 transition-colors text-neutral-600"
      >
        {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {open && (
        <div className="absolute top-full left-0 right-0 border-t border-neutral-100 bg-white px-4 py-3 flex flex-col items-end gap-1 sm:hidden">
          <Link
            href="/layoffs"
            onClick={() => setOpen(false)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#b3c953] bg-white text-sm text-black w-fit"
          >
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse flex-shrink-0" />
            Pakistan Layoffs Tracker
            <ArrowRight className="w-3.5 h-3.5 text-neutral-400" />
          </Link>
          <Link
            href="/companies"
            onClick={() => setOpen(false)}
            className="text-sm text-neutral-600 hover:text-neutral-900 px-3 py-2 rounded-md hover:bg-neutral-100 transition-colors"
          >
            Companies
          </Link>
          <Link
            href="/roles"
            onClick={() => setOpen(false)}
            className="text-sm text-neutral-600 hover:text-neutral-900 px-3 py-2 rounded-md hover:bg-neutral-100 transition-colors"
          >
            Roles
          </Link>
        </div>
      )}
    </>
  );
}
