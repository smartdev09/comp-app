import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { resend } from "@/lib/email/client";
import { buildLayoffAlertEmail } from "@/lib/email/templates/layoffs";
import { LAYOFFS } from "@/lib/layoffs-data";
import { layoffKey } from "@/lib/layoff-alerts";

const BATCH_SIZE = 100; // Resend batch API limit

// Emails every confirmed, active subscriber about one layoff entry.
// Each entry can be sent at most once (layoff_notifications primary key).
export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || user.email !== process.env.ADMIN_EMAIL) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { key } = await request.json().catch(() => ({}));
  const layoff = LAYOFFS.find((l) => layoffKey(l) === key);
  if (!layoff) {
    return NextResponse.json({ error: "layoff not found" }, { status: 404 });
  }

  const admin = createAdminClient();

  // Claim the entry first so a double click can't send twice.
  const { error: claimError } = await admin
    .from("layoff_notifications")
    .insert({ layoff_key: key });
  if (claimError) {
    if (claimError.code === "23505") {
      return NextResponse.json({ error: "already sent for this layoff" }, { status: 409 });
    }
    return NextResponse.json({ error: claimError.message }, { status: 500 });
  }

  const { data: subscribers, error } = await admin
    .from("layoff_subscribers")
    .select("email, token")
    .not("confirmed_at", "is", null)
    .is("unsubscribed_at", null);

  if (error) {
    await admin.from("layoff_notifications").delete().eq("layoff_key", key);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  let sent = 0;
  const failures: string[] = [];

  for (let i = 0; i < (subscribers ?? []).length; i += BATCH_SIZE) {
    const batch = subscribers!.slice(i, i + BATCH_SIZE).map((s) => {
      const { subject, html, unsubscribeUrl } = buildLayoffAlertEmail(layoff, s.token);
      return {
        from: process.env.RESEND_FROM_EMAIL!,
        to: s.email,
        subject,
        html,
        headers: {
          "List-Unsubscribe": `<${unsubscribeUrl}>`,
          "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
        },
      };
    });

    const { error: sendError } = await resend.batch.send(batch);
    if (sendError) failures.push(sendError.message);
    else sent += batch.length;
  }

  if (sent === 0 && failures.length > 0) {
    // Nothing went out: release the claim so it can be retried.
    await admin.from("layoff_notifications").delete().eq("layoff_key", key);
    return NextResponse.json({ error: failures[0] }, { status: 502 });
  }

  await admin.from("layoff_notifications").update({ recipient_count: sent }).eq("layoff_key", key);

  return NextResponse.json({ sent, failedBatches: failures.length });
}
