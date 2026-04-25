import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendRejectionEmail } from "@/lib/email/templates/submission";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user || user.email !== process.env.ADMIN_EMAIL) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const { reason } = await request.json();

  if (!reason?.trim()) {
    return NextResponse.json({ error: "Rejection reason required" }, { status: 400 });
  }

  const admin = createAdminClient();

  const { data: submission, error } = await admin
    .from("salary_submissions")
    .update({ status: "rejected", rejection_reason: reason.trim() })
    .eq("id", id)
    .select("user_id")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const { data: userData } = await admin.auth.admin.getUserById(submission.user_id);
  if (userData.user?.email) {
    await sendRejectionEmail(userData.user.email, reason.trim()).catch(() => {});
  }

  return NextResponse.json({ success: true });
}
