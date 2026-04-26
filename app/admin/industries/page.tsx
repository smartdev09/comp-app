import { Suspense } from "react";
import { createAdminClient } from "@/lib/supabase/admin";
import { IndustryManager } from "@/components/admin/industry-manager";

async function IndustriesContent() {
  const admin = createAdminClient();
  const { data: industries } = await admin
    .from("industries")
    .select("id, name, slug")
    .order("name");

  return <IndustryManager initialIndustries={industries ?? []} />;
}

export default function AdminIndustriesPage() {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-lg font-semibold text-neutral-900">Industries</h1>
        <p className="text-sm text-neutral-400 mt-1">
          Create industries here, then tag companies from the Companies page.
        </p>
      </div>
      <Suspense fallback={<div className="text-sm text-neutral-400">Loading…</div>}>
        <IndustriesContent />
      </Suspense>
    </div>
  );
}
