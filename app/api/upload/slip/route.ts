import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getSlipUploadUrl } from "@/lib/r2";

const ALLOWED_EXTENSIONS = ["pdf", "jpg", "jpeg", "png"];

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { ext } = await request.json();

  if (!ALLOWED_EXTENSIONS.includes(ext?.toLowerCase())) {
    return NextResponse.json({ error: "Invalid file type" }, { status: 400 });
  }

  const { url, key } = await getSlipUploadUrl(user.id, ext.toLowerCase());
  return NextResponse.json({ url, key });
}
