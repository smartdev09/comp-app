import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Database } from "@/lib/supabase/database.types";

function toSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

type SubmissionInsert = Database["public"]["Tables"]["salary_submissions"]["Insert"];

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const admin = createAdminClient();

  // Resolve or auto-create company
  const companyRaw: string = body.company_raw?.trim();
  let companyId: string | null = null;
  if (companyRaw) {
    const { data: existing } = await admin
      .from("companies")
      .select("id")
      .ilike("canonical_name", companyRaw)
      .maybeSingle();

    if (existing) {
      companyId = existing.id;
    } else {
      const { data: created } = await admin
        .from("companies")
        .insert({ canonical_name: companyRaw, slug: toSlug(companyRaw) })
        .select("id")
        .single();
      companyId = created?.id ?? null;
    }
  }

  // Resolve or auto-create role
  const roleRaw: string = body.role_raw?.trim();
  let roleId: string | null = null;
  if (roleRaw) {
    const { data: existing } = await admin
      .from("roles")
      .select("id")
      .ilike("canonical_name", roleRaw)
      .maybeSingle();

    if (existing) {
      roleId = existing.id;
    } else {
      const { data: created } = await admin
        .from("roles")
        .insert({ canonical_name: roleRaw, slug: toSlug(roleRaw) })
        .select("id")
        .single();
      roleId = created?.id ?? null;
    }
  }

  const payload: SubmissionInsert = {
    user_id: user.id,
    company_id: companyId,
    company_raw: companyRaw,
    role_id: roleId,
    role_raw: roleRaw,
    title: body.title,
    level: body.level,
    city: body.city,
    work_type: body.work_type,
    submission_type: body.submission_type,
    salary_amount: body.salary_amount,
    currency: body.currency,
    years_experience: body.years_experience ?? null,
    education: body.education ?? null,
    slip_r2_key: body.slip_r2_key,
    offer_date: body.offer_date ?? null,
    negotiated: body.negotiated ?? null,
    how_found: body.how_found ?? null,
  };

  const { error } = await supabase.from("salary_submissions").insert(payload);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
