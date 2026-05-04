"use client";

import { useEffect, use } from "react";
import posthog from "posthog-js";

export function AuthErrorTracker({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = use(searchParams);

  useEffect(() => {
    posthog.capture("signin_callback_failed", {
      error: params?.error ?? "unknown",
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}
