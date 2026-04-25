import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

// POST { canonicalId, duplicateId }
// Merges duplicate into canonical: updates all FKs, adds duplicate name to aliases, deletes duplicate
export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user || user.email !== process.env.ADMIN_EMAIL) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { canonicalId, duplicateId } = await request.json();
  if (!canonicalId || !duplicateId || canonicalId === duplicateId) {
    return NextResponse.json({ error: "Invalid ids" }, { status: 400 });
  }

  const admin = createAdminClient();

  // Fetch both companies
  const { data: canonical } = await admin.from("companies").select("id, canonical_name, aliases").eq("id", canonicalId).single();
  const { data: duplicate } = await admin.from("companies").select("id, canonical_name, aliases").eq("id", duplicateId).single();
  if (!canonical || !duplicate) return NextResponse.json({ error: "Company not found" }, { status: 404 });

  // Re-point all submissions
  await admin.from("salary_submissions").update({ company_id: canonicalId }).eq("company_id", duplicateId);

  // Re-point all alerts
  await admin.from("salary_alerts").update({ company_id: canonicalId }).eq("company_id", duplicateId);

  // Merge aliases
  const mergedAliases = Array.from(new Set([
    ...canonical.aliases,
    duplicate.canonical_name,
    ...duplicate.aliases,
  ]));
  await admin.from("companies").update({ aliases: mergedAliases }).eq("id", canonicalId);

  // Delete duplicate
  await admin.from("companies").delete().eq("id", duplicateId);

  return NextResponse.json({ success: true });
}
