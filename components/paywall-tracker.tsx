"use client";

import { useEffect } from "react";
import posthog from "posthog-js";

export function PaywallTracker({ lockedCount }: { lockedCount: number }) {
  useEffect(() => {
    posthog.capture("paywall_hit", {
      locked_count: lockedCount,
      page: typeof window !== "undefined" ? window.location.pathname : undefined,
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}
