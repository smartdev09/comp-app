import { createClient } from "@supabase/supabase-js";

/**
 * Service-role admin client — server-only. Never expose to the browser.
 * Use for operations that bypass Row Level Security (e.g. background jobs, webhooks).
 */
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  );
}
