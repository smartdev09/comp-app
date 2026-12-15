"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Bell, Loader2 } from "lucide-react";
import {
  ActionCardContent,
  actionPanelClass,
  buttonCls,
  inputCls,
} from "@/components/action-card";

const STATUS_MESSAGES: Record<string, string> = {
  confirmed: "You're subscribed. We'll email you when a layoff is added.",
  unsubscribed: "You've been unsubscribed. You won't get any more layoff alerts.",
  invalid: "That link is invalid or has expired. Subscribe again below.",
  error: "Something went wrong. Try the link again in a minute.",
};

export function LayoffAlertsForm() {
  const searchParams = useSearchParams();
  const linkStatus = searchParams.get("alerts");
  const banner = linkStatus ? STATUS_MESSAGES[linkStatus] : undefined;

  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [state, setState] = useState<"idle" | "loading" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setState("loading");
    setError("");
    try {
      const res = await fetch("/api/layoffs/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, website }),
      });
      if (res.ok) {
        setState("sent");
        return;
      }
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "something went wrong, try again");
      setState("error");
    } catch {
      setError("something went wrong, try again");
      setState("error");
    }
  }

  return (
    <div id="alerts" className={`${actionPanelClass} px-5 py-5 scroll-mt-24`}>
      <div className="flex flex-col md:flex-row md:items-center gap-4 md:gap-8">
        <div className="flex items-center gap-3 md:flex-1">
          <ActionCardContent
            icon={Bell}
            title="Get layoff alerts"
            subtitle="One email when a new layoff is added. Nothing else. Unsubscribe anytime."
            showArrow={false}
          />
        </div>

        <div className="md:w-[380px] flex-shrink-0">
          {state === "sent" ? (
            <p className="text-sm text-emerald-600 font-medium" role="status">
              ✓ check your inbox and click the link to confirm
            </p>
          ) : (
            <form onSubmit={onSubmit} className="flex gap-2">
              {/* Honeypot: hidden from people, filled by bots. */}
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                className="hidden"
              />
              <label htmlFor="layoff-alerts-email" className="sr-only">email</label>
              <input
                id="layoff-alerts-email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`${inputCls} flex-1 min-w-0`}
              />
              <button type="submit" disabled={!email || state === "loading"} className={buttonCls}>
                {state === "loading" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "subscribe"}
              </button>
            </form>
          )}
          {state === "error" && (
            <p className="text-xs text-red-500 mt-2" role="alert">{error}</p>
          )}
        </div>
      </div>

      {banner && (
        <p className="text-sm text-neutral-700 mt-4 pt-4 border-t border-neutral-100" role="status">
          {banner}
        </p>
      )}
    </div>
  );
}
