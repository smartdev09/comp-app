"use client";

import { useState, useRef } from "react";
import { Upload, CheckCircle2, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

export function LogoUploader({ companyId, hasLogo }: { companyId: string; hasLogo: boolean }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [done, setDone] = useState(hasLogo);

  async function handleFile(file: File) {
    if (!file.name.endsWith(".svg")) {
      alert("SVG files only");
      return;
    }
    setUploading(true);

    const res = await fetch(`/api/admin/companies/${companyId}/logo`, { method: "POST" });
    const { url } = await res.json();

    await fetch(url, {
      method: "PUT",
      body: file,
      headers: { "Content-Type": "image/svg+xml" },
    });

    setDone(true);
    setUploading(false);
    router.refresh();
  }

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept=".svg"
        className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
      />
      <button
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className="flex items-center gap-1.5 text-xs text-neutral-500 hover:text-neutral-900 transition-colors disabled:opacity-50"
      >
        {uploading
          ? <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Uploading…</>
          : done
          ? <><CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Replace logo</>
          : <><Upload className="w-3.5 h-3.5" /> Upload SVG</>}
      </button>
    </>
  );
}
