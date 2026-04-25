import { Suspense } from "react";
import { createAdminClient } from "@/lib/supabase/admin";
import { MergeTool } from "@/components/admin/merge-tool";
import { LogoUploader } from "@/components/admin/logo-uploader";

async function CompaniesContent() {
  const admin = createAdminClient();
  const { data: companies } = await admin
    .from("companies")
    .select("id, canonical_name, aliases, logo_r2_key, created_at")
    .order("canonical_name");

  const items = companies ?? [];

  return (
    <>
      <MergeTool items={items} endpoint="/api/admin/companies/merge" />

      <div className="border border-neutral-200 rounded-xl overflow-hidden bg-white">
        <div className="grid grid-cols-12 gap-4 px-5 py-2.5 border-b border-neutral-100 bg-neutral-50/80 text-[11px] font-medium text-neutral-400 uppercase tracking-wider">
          <div className="col-span-4">Name</div>
          <div className="col-span-5">Aliases</div>
          <div className="col-span-3 text-right">Logo</div>
        </div>

        {items.length === 0 && (
          <p className="text-sm text-neutral-400 py-8 text-center">No companies yet.</p>
        )}

        {items.map((c) => (
          <div key={c.id} className="grid grid-cols-12 gap-4 px-5 py-3.5 items-center border-b border-neutral-100 last:border-0">
            <div className="col-span-4">
              <p className="text-sm font-medium text-neutral-900">{c.canonical_name}</p>
              <p className="text-xs text-neutral-400 font-mono">{c.id.slice(0, 8)}…</p>
            </div>
            <div className="col-span-5">
              {c.aliases.length > 0 ? (
                <div className="flex flex-wrap gap-1">
                  {c.aliases.map((a) => (
                    <span key={a} className="text-xs px-1.5 py-0.5 bg-neutral-100 text-neutral-600 rounded">{a}</span>
                  ))}
                </div>
              ) : (
                <span className="text-xs text-neutral-300">—</span>
              )}
            </div>
            <div className="col-span-3 flex justify-end">
              <LogoUploader companyId={c.id} hasLogo={!!c.logo_r2_key} />
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

export default function AdminCompaniesPage() {
  return (
    <div>
      <h1 className="text-lg font-semibold text-neutral-900 mb-6">Companies</h1>
      <Suspense fallback={<div className="text-sm text-neutral-400">Loading…</div>}>
        <CompaniesContent />
      </Suspense>
    </div>
  );
}
