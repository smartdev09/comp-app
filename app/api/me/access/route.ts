import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ hasAccess: false });
  }

  const { count } = await supabase
    .from("salary_submissions")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id)
    .eq("status", "approved");

  return NextResponse.json(
    { hasAccess: (count ?? 0) > 0 },
    { headers: { "Cache-Control": "private, max-age=60" } },
  );
}
