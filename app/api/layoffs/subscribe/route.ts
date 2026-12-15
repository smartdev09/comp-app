import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendLayoffConfirmEmail } from "@/lib/email/templates/layoffs";
import { CONFIRMATION_RESEND_COOLDOWN_MS, normalizeEmail } from "@/lib/layoff-alerts";

// Public, unauthenticated. Double opt-in: this only sends a confirmation link.
// Responses are identical whether or not the address is already subscribed,
// so the endpoint can't be used to check who is on the list.
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);

  // Honeypot: real users never see or fill this field.
  if (body?.website) return NextResponse.json({ success: true });

  const email = normalizeEmail(body?.email);
  if (!email) {
    return NextResponse.json({ error: "enter a valid email" }, { status: 400 });
  }

  const admin = createAdminClient();

  const { data: existing, error: readError } = await admin
    .from("layoff_subscribers")
    .select("id, token, confirmed_at, unsubscribed_at, confirmation_sent_at")
    .eq("email", email)
    .maybeSingle();

  if (readError) {
    return NextResponse.json({ error: "something went wrong, try again" }, { status: 500 });
  }

  // Already active: nothing to do.
  if (existing?.confirmed_at && !existing.unsubscribed_at) {
    return NextResponse.json({ success: true });
  }

  // Don't let anyone spam an inbox with confirmation emails.
  if (
    existing?.confirmation_sent_at &&
    Date.now() - new Date(existing.confirmation_sent_at).getTime() < CONFIRMATION_RESEND_COOLDOWN_MS
  ) {
    return NextResponse.json({ success: true });
  }

  let token: string;
  const now = new Date().toISOString();

  if (existing) {
    // Unconfirmed, or previously unsubscribed: require a fresh confirmation.
    const { error } = await admin
      .from("layoff_subscribers")
      .update({ confirmed_at: null, unsubscribed_at: null, confirmation_sent_at: now })
      .eq("id", existing.id);
    if (error) {
      return NextResponse.json({ error: "something went wrong, try again" }, { status: 500 });
    }
    token = existing.token;
  } else {
    const { data, error } = await admin
      .from("layoff_subscribers")
      .insert({ email, confirmation_sent_at: now })
      .select("token")
      .single();
    if (error) {
      // Concurrent signup for the same address: the other request sends the email.
      if (error.code === "23505") return NextResponse.json({ success: true });
      return NextResponse.json({ error: "something went wrong, try again" }, { status: 500 });
    }
    token = data.token;
  }

  const { error: sendError } = await sendLayoffConfirmEmail(email, token);
  if (sendError) {
    // Clear the cooldown so the user can retry straight away.
    await admin.from("layoff_subscribers").update({ confirmation_sent_at: null }).eq("email", email);
    return NextResponse.json({ error: "couldn't send the confirmation email, try again" }, { status: 502 });
  }

  return NextResponse.json({ success: true });
}
