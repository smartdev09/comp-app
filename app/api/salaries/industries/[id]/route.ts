import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { count } = await supabase
    .from("salary_submissions")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id)
    .eq("status", "approved");
  if ((count ?? 0) === 0) return NextResponse.json({ error: "No access" }, { status: 403 });

  const { data: cis } = await supabase
    .from("company_industries")
    .select("company_id")
    .eq("industry_id", id);

  const companyIds = (cis ?? []).map((r) => r.company_id);
  if (companyIds.length === 0) return NextResponse.json({ rows: [] });

  const { data: rows } = await supabase
    .from("salary_submissions")
    .select("id, salary_amount, level, city, work_type, currency, created_at, title, company_id, companies(canonical_name, slug, logo_r2_key)")
    .eq("status", "approved")
    .in("company_id", companyIds)
    .order("created_at", { ascending: false });

  return NextResponse.json({ rows: rows ?? [] });
}
