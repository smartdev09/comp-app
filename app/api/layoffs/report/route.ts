import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { putLayoffEvidence } from "@/lib/r2";
import {
  MAX_EVIDENCE_BYTES,
  cleanText,
  cleanUrl,
  sniffEvidenceType,
} from "@/lib/layoff-alerts";

// Public, unauthenticated "know about a layoff we missed?" form (multipart).
// Every report needs a source: a link, an uploaded file, or both.
// Reports are reviewed in /admin/layoffs before anything is published.
export async function POST(request: NextRequest) {
  const form = await request.formData().catch(() => null);
  if (!form) {
    return NextResponse.json({ error: "something went wrong, try again" }, { status: 400 });
  }

  // Honeypot: real users never see or fill this field.
  if (form.get("website")) return NextResponse.json({ success: true });

  const company = cleanText(form.get("company"), 100);
  const details = cleanText(form.get("details"), 1000);
  if (!company || !details) {
    return NextResponse.json({ error: "add the company name and what happened" }, { status: 400 });
  }

  const rawSource = form.get("source_url");
  const rawSourceText = typeof rawSource === "string" ? rawSource.trim() : "";
  const sourceUrl = rawSourceText ? cleanUrl(rawSourceText) : null;
  if (rawSourceText && !sourceUrl) {
    return NextResponse.json({ error: "source link must be a full link (https://…)" }, { status: 400 });
  }

  const file = form.get("source_file");
  const hasFile = file instanceof File && file.size > 0;

  if (!sourceUrl && !hasFile) {
    return NextResponse.json({ error: "add a source link or upload a file" }, { status: 400 });
  }

  let sourceFileKey: string | null = null;
  if (hasFile) {
    if (file.size > MAX_EVIDENCE_BYTES) {
      return NextResponse.json({ error: "file is too large (max 4 MB)" }, { status: 400 });
    }
    const bytes = new Uint8Array(await file.arrayBuffer());
    const ext = sniffEvidenceType(bytes);
    if (!ext) {
      return NextResponse.json({ error: "upload a pdf, jpg or png" }, { status: 400 });
    }
    try {
      sourceFileKey = await putLayoffEvidence(bytes, ext);
    } catch {
      return NextResponse.json({ error: "couldn't upload the file, try again" }, { status: 502 });
    }
  }

  const admin = createAdminClient();
  const { error } = await admin.from("layoff_reports").insert({
    company,
    details,
    happened_at: cleanText(form.get("happened_at"), 50),
    source_url: sourceUrl,
    source_file_key: sourceFileKey,
  });

  if (error) {
    return NextResponse.json({ error: "something went wrong, try again" }, { status: 500 });
  }
  return NextResponse.json({ success: true });
}
