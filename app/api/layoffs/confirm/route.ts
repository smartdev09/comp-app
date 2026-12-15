import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isUuid } from "@/lib/layoff-alerts";

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token");
  const redirect = (status: string) =>
    NextResponse.redirect(new URL(`/layoffs?alerts=${status}#alerts`, request.url));

  if (!isUuid(token)) return redirect("invalid");

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("layoff_subscribers")
    .update({ confirmed_at: new Date().toISOString(), unsubscribed_at: null })
    .eq("token", token)
    .select("id");

  if (error) return redirect("error");
  if (!data?.length) return redirect("invalid");
  return redirect("confirmed");
}
