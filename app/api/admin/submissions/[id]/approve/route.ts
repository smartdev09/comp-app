import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendApprovalEmail } from "@/lib/email/templates/submission";
import { sendAlertEmail } from "@/lib/email/templates/alert";

export async function POST(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user || user.email !== process.env.ADMIN_EMAIL) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const admin = createAdminClient();

  const now = new Date();
  const expiresAt = new Date(now);
  expiresAt.setFullYear(expiresAt.getFullYear() + 1);

  const { data: submission, error } = await admin
    .from("salary_submissions")
    .update({
      status: "approved",
      approved_at: now.toISOString(),
      expires_at: expiresAt.toISOString(),
    })
    .eq("id", id)
    .select("user_id, company_id, role_id, company_raw, title, city, salary_amount, currency")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Send approval email to submitter
  const { data: userData } = await admin.auth.admin.getUserById(submission.user_id);
  if (userData.user?.email) {
    await sendApprovalEmail(userData.user.email).catch(() => {});
  }

  // Fire alert notifications (non-blocking)
  fireAlerts(admin, submission).catch(() => {});

  return NextResponse.json({ success: true });
}

async function fireAlerts(
  admin: ReturnType<typeof createAdminClient>,
  submission: {
    user_id: string;
    company_id: string | null;
    role_id: string | null;
    company_raw: string;
    title: string;
    city: string;
    salary_amount: number;
    currency: string;
  },
) {
  const { data: alerts } = await admin
    .from("salary_alerts")
    .select("id, user_id, company_id, role_id, city")
    .neq("user_id", submission.user_id);

  if (!alerts?.length) return;

  // Match: every non-null field on the alert must match the submission
  const matched = alerts.filter((alert) => {
    if (alert.company_id && alert.company_id !== submission.company_id) return false;
    if (alert.role_id && alert.role_id !== submission.role_id) return false;
    if (alert.city && alert.city.toLowerCase() !== submission.city.toLowerCase()) return false;
    return true;
  });

  // Deduplicate by user_id
  const userIds = [...new Set(matched.map((a) => a.user_id))];

  await Promise.allSettled(
    userIds.map(async (userId) => {
      const { data } = await admin.auth.admin.getUserById(userId);
      if (!data.user?.email) return;
      await sendAlertEmail(data.user.email, {
        companyName: submission.company_raw,
        title: submission.title,
        city: submission.city,
        salaryAmount: submission.salary_amount,
        currency: submission.currency,
      });
    }),
  );
}
