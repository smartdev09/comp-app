import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getLogoUploadUrl } from "@/lib/r2";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user || user.email !== process.env.ADMIN_EMAIL) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const { url, key } = await getLogoUploadUrl(id);

  // Pre-save the key so it's ready once upload completes
  const admin = createAdminClient();
  await admin.from("companies").update({ logo_r2_key: key, logo_updated_at: new Date().toISOString() }).eq("id", id);

  return NextResponse.json({ url, key });
}
