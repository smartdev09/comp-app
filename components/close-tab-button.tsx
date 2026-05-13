"use client";

import { X } from "lucide-react";

export function CloseTabButton() {
  return (
    <button
      onClick={() => window.close()}
      aria-label="close"
      className="w-8 h-8 flex items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 transition-colors"
    >
      <X className="w-4 h-4" />
    </button>
  );
}
