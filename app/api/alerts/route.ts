import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data, error } = await supabase
    .from("salary_alerts")
    .select("id, city, company_id, role_id, companies(canonical_name), roles(canonical_name), created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { count } = await supabase
    .from("salary_alerts")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id);

  if ((count ?? 0) >= 5) {
    return NextResponse.json({ error: "Maximum 5 alerts allowed" }, { status: 400 });
  }

  const { company_id, role_id, city } = await request.json();
  if (!company_id && !role_id && !city?.trim()) {
    return NextResponse.json({ error: "At least one filter required" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("salary_alerts")
    .insert({
      user_id: user.id,
      company_id: company_id ?? null,
      role_id: role_id ?? null,
      city: city?.trim() ?? null,
    })
    .select("id, city, company_id, role_id, companies(canonical_name), roles(canonical_name), created_at")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data, { status: 201 });
}
