import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user || user.email !== process.env.ADMIN_EMAIL) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const admin = createAdminClient();

  const { data: submission } = await admin
    .from("salary_submissions")
    .select("user_id")
    .eq("id", id)
    .single();

  if (!submission) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { data: userData } = await admin.auth.admin.getUserById(submission.user_id);
  return NextResponse.json({ email: userData.user?.email ?? null });
}
