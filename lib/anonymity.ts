import { unstable_cache } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { buildAnonymityMaps, type AnonymityMaps } from "@/lib/salary-helpers";

async function fetchAnonymityMaps(): Promise<AnonymityMaps> {
  const supabase = createAdminClient();
  const { data } = await supabase
    .from("salary_submissions")
    .select("company_id, city, title")
    .eq("status", "approved")
    .not("company_id", "is", null);

  return buildAnonymityMaps(data ?? []);
}

/**
 * Returns pre-computed k-anonymity count maps for all approved submissions.
 * Cached for 1 hour and invalidated whenever the "submissions" tag is purged
 * (e.g. after an admin approves or rejects a submission).
 */
export const getAnonymityMaps = unstable_cache(
  fetchAnonymityMaps,
  ["anonymity-maps-v2"],
  { revalidate: 3600, tags: ["submissions"] },
);
