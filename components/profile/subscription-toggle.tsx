"use client";

import { useState } from "react";

export function SubscriptionToggle({
  subscribed,
  email,
}: {
  subscribed: boolean;
  email: string;
}) {
  const [active, setActive] = useState(subscribed);
  const [loading, setLoading] = useState(false);

  async function toggle() {
    setLoading(true);
    if (active) {
      await fetch("/api/subscriptions", { method: "DELETE" });
      setActive(false);
    } else {
      await fetch("/api/subscriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      setActive(true);
    }
    setLoading(false);
  }

  return (
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-neutral-900">weekly digest</p>
        <p className="text-xs text-neutral-400 mt-0.5">median salaries and new entries every week</p>
      </div>
      <button
        onClick={toggle}
        disabled={loading}
        className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none disabled:opacity-50 ${
          active ? "bg-neutral-900" : "bg-neutral-200"
        }`}
      >
        <span
          className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
            active ? "translate-x-4" : "translate-x-0"
          }`}
        />
      </button>
    </div>
  );
}
