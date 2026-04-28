import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

function safeNext(raw: string | null): string {
  if (!raw) return "/";
  // Only allow relative paths — no protocol-relative or absolute URLs.
  try {
    // If it parses as an absolute URL it's rejected.
    new URL(raw);
    return "/";
  } catch {
    // Not an absolute URL; ensure it starts with a single slash.
    return raw.startsWith("/") && !raw.startsWith("//") ? raw : "/";
  }
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = safeNext(searchParams.get("next"));

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  return NextResponse.redirect(
    `${origin}/auth/error?error=Could not sign in with Google`,
  );
}
