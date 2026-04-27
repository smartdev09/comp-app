import { createClient } from "@/lib/supabase/server";

/**
 * Server-side gate decision. Reads the Supabase session cookie and checks
 * whether the current user has at least one approved salary submission.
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

    const { count } = await supabase
      .from("salary_submissions")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("status", "approved");

    return (count ?? 0) > 0;
  } catch {
    return false;
  }
}
