import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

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

  const { data: canonical } = await admin.from("roles").select("id, canonical_name, aliases").eq("id", canonicalId).single();
  const { data: duplicate } = await admin.from("roles").select("id, canonical_name, aliases").eq("id", duplicateId).single();
  if (!canonical || !duplicate) return NextResponse.json({ error: "Role not found" }, { status: 404 });

  await admin.from("salary_submissions").update({ role_id: canonicalId }).eq("role_id", duplicateId);
  await admin.from("salary_alerts").update({ role_id: canonicalId }).eq("role_id", duplicateId);

  const mergedAliases = Array.from(new Set([
    ...canonical.aliases,
    duplicate.canonical_name,
    ...duplicate.aliases,
  ]));
  await admin.from("roles").update({ aliases: mergedAliases }).eq("id", canonicalId);
  await admin.from("roles").delete().eq("id", duplicateId);

  return NextResponse.json({ success: true });
}
