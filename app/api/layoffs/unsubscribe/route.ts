import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isUuid } from "@/lib/layoff-alerts";

async function unsubscribe(token: string | null) {
  if (!isUuid(token)) return "invalid";
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("layoff_subscribers")
    .update({ unsubscribed_at: new Date().toISOString() })
    .eq("token", token)
    .select("id");
  if (error) return "error";
  return data?.length ? "unsubscribed" : "invalid";
}

// Link in the email footer.
export async function GET(request: NextRequest) {
  const status = await unsubscribe(request.nextUrl.searchParams.get("token"));
  return NextResponse.redirect(new URL(`/layoffs?alerts=${status}#alerts`, request.url));
}

// One-click unsubscribe from mail clients (RFC 8058, List-Unsubscribe-Post).
export async function POST(request: NextRequest) {
  const status = await unsubscribe(request.nextUrl.searchParams.get("token"));
  return new NextResponse(null, { status: status === "error" ? 500 : 200 });
}
