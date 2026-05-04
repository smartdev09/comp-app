import posthog from "posthog-js";

declare global {
  interface Window {
    gtag: (
      command: "config" | "event" | "js" | "set",
      targetId: string | Date,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      params?: Record<string, any>
    ) => void;
    dataLayer: unknown[];
  }
}

export function trackEvent(
  eventName: string,
  params?: Record<string, string | number | boolean>
) {
  if (typeof window === "undefined") return;
  // PostHog
  posthog.capture(eventName, params);
  // Google Analytics (kept for continuity)
  if (typeof window.gtag === "function") {
    window.gtag("event", eventName, params);
  }
}
