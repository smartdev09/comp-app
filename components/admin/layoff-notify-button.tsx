"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";

export function LayoffNotifyButton({
  layoffKey,
  company,
  subscriberCount,
}: {
  layoffKey: string;
  company: string;
  subscriberCount: number;
}) {
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function send() {
    if (!confirm(`email ${subscriberCount} subscriber(s) about ${company}? this can't be undone.`)) return;
    setState("loading");
    const res = await fetch("/api/admin/layoffs/notify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key: layoffKey }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      setState("done");
      setMessage(
        data.failedBatches
          ? `sent to ${data.sent}, ${data.failedBatches} batch(es) failed`
          : `sent to ${data.sent}`,
      );
    } else {
      setState("error");
      setMessage(data.error ?? "failed");
    }
  }

  if (state === "done") return <span className="text-xs text-emerald-700">{message}</span>;

  return (
    <div className="flex items-center gap-2 justify-end">
      {state === "error" && <span className="text-xs text-red-500">{message}</span>}
      <button
        onClick={send}
        disabled={state === "loading" || subscriberCount === 0}
        className="inline-flex items-center gap-1.5 rounded-md bg-neutral-900 px-3 py-1 text-xs font-medium text-white hover:bg-neutral-700 disabled:opacity-40 transition-colors"
      >
        {state === "loading" && <Loader2 className="w-3 h-3 animate-spin" />}
        notify subscribers
      </button>
    </div>
  );
}
