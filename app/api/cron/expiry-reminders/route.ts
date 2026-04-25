import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendExpiryReminderEmail } from "@/lib/email/templates/submission";

// Called daily by a cron job. Protect with CRON_SECRET header.
export async function GET(request: NextRequest) {
  const secret = request.headers.get("x-cron-secret");
  if (secret !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createAdminClient();

  const now = new Date();
  const in14Days = new Date(now);
  in14Days.setDate(in14Days.getDate() + 14);

  // Find approved submissions expiring within 14 days that haven't been reminded yet
  const { data: submissions, error } = await admin
    .from("salary_submissions")
    .select("id, user_id, expires_at")
    .eq("status", "approved")
    .is("expiry_reminder_sent_at", null)
    .lte("expires_at", in14Days.toISOString())
    .gte("expires_at", now.toISOString());

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!submissions?.length) return NextResponse.json({ sent: 0 });

  let sent = 0;

  await Promise.allSettled(
    submissions.map(async (sub) => {
      const { data } = await admin.auth.admin.getUserById(sub.user_id);
      if (!data.user?.email) return;

      await sendExpiryReminderEmail(data.user.email, sub.expires_at!);

      await admin
        .from("salary_submissions")
        .update({ expiry_reminder_sent_at: new Date().toISOString() })
        .eq("id", sub.id);

      sent++;
    }),
  );

  return NextResponse.json({ sent });
}
