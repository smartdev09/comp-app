"use client";

import { useEffect, useState } from "react";
import { Shield, X, ArrowRight } from "lucide-react";

export function AnonymityModal() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }

    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-6 group flex items-center gap-3 px-4 py-3 rounded-xl border border-neutral-200 bg-neutral-50 hover:border-neutral-300 hover:bg-neutral-50 transition-all max-w-sm"
      >
        <div className="w-9 h-9 rounded-lg bg-[#E4FF70] flex items-center justify-center flex-shrink-0">
          <Shield className="w-4 h-4 text-neutral-800" />
        </div>
        <div className="text-left">
          <p className="text-sm font-semibold text-neutral-900">Your anonymity is protected</p>
          <p className="text-xs text-neutral-400 mt-0.5">Read how we keep your identity safe</p>
        </div>
        <ArrowRight className="w-4 h-4 text-neutral-300 group-hover:text-neutral-600 ml-auto flex-shrink-0 transition-colors" />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-3 sm:items-center sm:p-6"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="how we ensure anonymity"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-neutral-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#E4FF70] flex items-center justify-center flex-shrink-0">
                  <Shield className="w-4 h-4 text-neutral-800" />
                </div>
                <h3 className="text-sm font-semibold text-neutral-900">How we protect your anonymity</h3>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-md p-1 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700 transition-colors"
                aria-label="close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="px-5 py-5 space-y-4">
              <div className="flex gap-3">
                <span className="mt-0.5 w-5 h-5 rounded-full bg-[#E4FF70] flex items-center justify-center text-[11px] font-bold text-neutral-800 flex-shrink-0">1</span>
                <p className="text-sm text-neutral-600 leading-relaxed">
                  <span className="font-semibold text-neutral-900">Company names are hidden</span> until at least 3 people from the same company share compensation details. until then, it shows as <span className="font-medium text-neutral-800 bg-neutral-100 px-1.5 py-0.5 rounded">mid tier company</span>.
                </p>
              </div>
              <div className="flex gap-3">
                <span className="mt-0.5 w-5 h-5 rounded-full bg-[#E4FF70] flex items-center justify-center text-[11px] font-bold text-neutral-800 flex-shrink-0">2</span>
                <p className="text-sm text-neutral-600 leading-relaxed">
                  <span className="font-semibold text-neutral-900">Job titles are hidden</span> until at least 3 people with the same title at the same company submit. until then, it shows as <span className="font-medium text-neutral-800 bg-neutral-100 px-1.5 py-0.5 rounded">software engineer</span>.
                </p>
              </div>
              <div className="flex gap-3">
                <span className="mt-0.5 w-5 h-5 rounded-full bg-[#E4FF70] flex items-center justify-center text-[11px] font-bold text-neutral-800 flex-shrink-0">3</span>
                <p className="text-sm text-neutral-600 leading-relaxed">
                  <span className="font-semibold text-neutral-900">Your payslip is reviewed</span> — information that could identify you is removed before your submission is published. you can also redact your name, CNIC, and bank details yourself using the redaction tool.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
