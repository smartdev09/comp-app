"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function LayoffReportDismiss({ id }: { id: string }) {
  const router = useRouter();
  const [state, setState] = useState<"idle" | "loading" | "error">("idle");

  async function dismiss() {
    setState("loading");
    const res = await fetch(`/api/admin/layoffs/reports/${id}`, { method: "PATCH" });
    if (res.ok) router.refresh();
    else setState("error");
  }

  return (
    <button
      onClick={dismiss}
      disabled={state === "loading"}
      className={`text-xs transition-colors ${state === "error" ? "text-red-500" : "text-neutral-500 hover:text-neutral-900"}`}
    >
      {state === "error" ? "failed, retry" : state === "loading" ? "…" : "mark reviewed"}
    </button>
  );
}
