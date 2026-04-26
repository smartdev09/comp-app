import { Suspense } from "react";
import { createAdminClient } from "@/lib/supabase/admin";
import { MergeTool } from "@/components/admin/merge-tool";
import { SlugEditor } from "@/components/admin/slug-editor";

async function RolesContent() {
  const admin = createAdminClient();
  const { data: roles } = await admin
    .from("roles")
    .select("id, canonical_name, aliases, slug, created_at")
    .order("canonical_name");

  const items = roles ?? [];

  return (
    <>
      <MergeTool items={items} endpoint="/api/admin/roles/merge" />

      <div className="border border-neutral-200 rounded-xl overflow-hidden bg-white">
        <div className="grid grid-cols-12 gap-4 px-5 py-2.5 border-b border-neutral-100 bg-neutral-50/80 text-[11px] font-medium text-neutral-400 uppercase tracking-wider">
          <div className="col-span-4">Role / Slug</div>
          <div className="col-span-8">Aliases</div>
        </div>

        {items.length === 0 && (
          <p className="text-sm text-neutral-400 py-8 text-center">No roles yet.</p>
        )}

        {items.map((r) => (
          <div key={r.id} className="grid grid-cols-12 gap-4 px-5 py-3.5 items-start border-b border-neutral-100 last:border-0">
            <div className="col-span-4">
              <p className="text-sm font-medium text-neutral-900">{r.canonical_name}</p>
              <SlugEditor entityType="roles" id={r.id} initialSlug={r.slug} />
            </div>
            <div className="col-span-8 pt-0.5">
              {r.aliases.length > 0 ? (
                <div className="flex flex-wrap gap-1">
                  {r.aliases.map((a) => (
                    <span key={a} className="text-xs px-1.5 py-0.5 bg-neutral-100 text-neutral-600 rounded">{a}</span>
                  ))}
                </div>
              ) : (
                <span className="text-xs text-neutral-300">—</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

export default function AdminRolesPage() {
  return (
    <div>
      <h1 className="text-lg font-semibold text-neutral-900 mb-6">Roles</h1>
      <Suspense fallback={<div className="text-sm text-neutral-400">Loading…</div>}>
        <RolesContent />
      </Suspense>
    </div>
  );
}
