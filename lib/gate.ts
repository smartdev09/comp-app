import { createClient } from "@/lib/supabase/server";

/**
 * Server-side gate decision. Reads the Supabase session cookie and checks
 * whether the current user has at least one approved, non-expired salary
 * submission.
 *
 * Safe to call from Server Components. Returns false for anonymous users
 * (including Googlebot) without any DB round-trip cost.
 */
export async function checkUserAccess(): Promise<boolean> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return false;

    const { data } = await supabase
      .from("salary_submissions")
      .select("expires_at")
      .eq("user_id", user.id)
      .eq("status", "approved")
      .limit(1)
      .maybeSingle();

    if (!data) return false;

    // If there's an expiry date, ensure it hasn't passed.
    if (data.expires_at && new Date(data.expires_at) < new Date()) return false;

    return true;
  } catch {
    return false;
  }
}
