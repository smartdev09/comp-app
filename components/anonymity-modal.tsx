"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";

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
        className="mt-4 text-left text-lg font-semibold text-neutral-900 underline underline-offset-4"
      >
        read how do we ensure anonymity
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-3 sm:items-center sm:p-6"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-2xl rounded-2xl bg-[#ddf37b] px-4 py-4 font-serif text-neutral-500 shadow-xl sm:px-8 sm:py-6"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="how we ensure anonymity"
          >
            <div className="mb-4 flex items-start justify-between gap-4">
              <h3 className="text-lg font-semibold text-neutral-900">how do we ensure anonymity?</h3>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-md p-1 text-neutral-500 hover:bg-neutral-200/60 hover:text-neutral-700 transition-colors"
                aria-label="close anonymity modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 leading-relaxed">
              <p>
                - the company name is only displayed if at least 3 people in the same city, from the same company submit compensation details.
                until then, a generic description like <b>mid tier company</b> will be displayed.
              </p>
              <p>
                - information that might help pinpointing the person sharing the compensation will be removed or changed during this review.
              </p>
              <p>
                - the role you entered is only displayed if at least 3 people in the same city, with the same title, from the same company share compensation details.
                until then, a generic description like <b>software engineer</b> is displayed.
              </p>
              <p>- when you upload your compensation details, you&apos;ll see a redaction tool. please redact personal information like your name, cnic, or bank details.</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
