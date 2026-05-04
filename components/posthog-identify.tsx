"use client";

import { useEffect } from "react";
import posthog from "posthog-js";
import { createClient } from "@/lib/supabase/client";

/**
 * Mounts in the root layout. On every page load it reads the Supabase session
 * and calls posthog.identify() so session replays and events are tied to a
 * real user rather than an anonymous ID.
 */
export function PostHogIdentify() {
  useEffect(() => {
    const supabase = createClient();

    async function identify() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        posthog.identify(user.id, {
          email: user.email,
          name: user.user_metadata?.full_name ?? user.user_metadata?.name ?? undefined,
          created_at: user.created_at,
        });
      } else {
        posthog.reset();
      }
    }

    identify();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user) {
        posthog.identify(session.user.id, {
          email: session.user.email,
          name: session.user.user_metadata?.full_name ?? session.user.user_metadata?.name ?? undefined,
        });
        // SIGNED_IN fires exactly once when the user lands back from the Google OAuth page
        if (event === "SIGNED_IN") {
          posthog.capture("signin_success", {
            provider: "google",
            email: session.user.email,
          });
        }
      } else {
        posthog.reset();
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  return null;
}
