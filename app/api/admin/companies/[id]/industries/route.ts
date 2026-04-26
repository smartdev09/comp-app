import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

// PUT { industryIds: string[] } — replaces the full industry set for a company
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || user.email !== process.env.ADMIN_EMAIL) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id: companyId } = await params;
  const { industryIds } = await request.json() as { industryIds: string[] };

  const admin = createAdminClient();

  // Delete existing then insert new (replace semantics)
  await admin.from("company_industries").delete().eq("company_id", companyId);

  if (industryIds.length > 0) {
    const rows = industryIds.map((industry_id) => ({ company_id: companyId, industry_id }));
    const { error } = await admin.from("company_industries").insert(rows);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
