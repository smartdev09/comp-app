import { Suspense } from "react";
import { createAdminClient } from "@/lib/supabase/admin";
import { MergeTool } from "@/components/admin/merge-tool";
import { LogoUploader } from "@/components/admin/logo-uploader";
import { SlugEditor } from "@/components/admin/slug-editor";
import { IndustryTagger } from "@/components/admin/industry-tagger";

async function CompaniesContent() {
  const admin = createAdminClient();

  const [{ data: companies }, { data: industries }, { data: companyIndustries }] =
    await Promise.all([
      admin.from("companies").select("id, canonical_name, aliases, logo_r2_key, slug, created_at").order("canonical_name"),
      admin.from("industries").select("id, name").order("name"),
      admin.from("company_industries").select("company_id, industry_id"),
    ]);

  const items = companies ?? [];
  const allIndustries = industries ?? [];

  const industryMap = new Map<string, string[]>();
  for (const ci of companyIndustries ?? []) {
    const existing = industryMap.get(ci.company_id) ?? [];
    existing.push(ci.industry_id);
    industryMap.set(ci.company_id, existing);
  }

  return (
    <>
      <MergeTool items={items} endpoint="/api/admin/companies/merge" />

      <div className="border border-neutral-200 rounded-xl overflow-hidden bg-white">
        <div className="grid grid-cols-12 gap-4 px-5 py-2.5 border-b border-neutral-100 bg-neutral-50/80 text-[11px] font-medium text-neutral-400 uppercase tracking-wider">
          <div className="col-span-3">Name / Slug</div>
          <div className="col-span-3">Aliases</div>
          <div className="col-span-4">Industries</div>
          <div className="col-span-2 text-right">Logo</div>
        </div>

        {items.length === 0 && (
          <p className="text-sm text-neutral-400 py-8 text-center">No companies yet.</p>
        )}

        {items.map((c) => (
          <div key={c.id} className="grid grid-cols-12 gap-4 px-5 py-3.5 items-start border-b border-neutral-100 last:border-0">
            <div className="col-span-3">
              <p className="text-sm font-medium text-neutral-900">{c.canonical_name}</p>
              <SlugEditor entityType="companies" id={c.id} initialSlug={c.slug} />
            </div>
            <div className="col-span-3 pt-0.5">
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
            <div className="col-span-4 pt-0.5">
              <IndustryTagger
                companyId={c.id}
                allIndustries={allIndustries}
                currentIndustryIds={industryMap.get(c.id) ?? []}
              />
            </div>
            <div className="col-span-2 flex justify-end pt-0.5">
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
