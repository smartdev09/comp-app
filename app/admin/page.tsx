import { Suspense } from "react";
import { createAdminClient } from "@/lib/supabase/admin";
import { SubmissionsTable } from "@/components/admin/submissions-table";

async function SubmissionsContent({ status }: { status: string }) {
  const admin = createAdminClient();
  console.log(admin);

  let query = admin
    .from("salary_submissions")
    .select("id, status, company_raw, title, level, city, work_type, submission_type, salary_amount, currency, years_experience, education, offer_date, negotiated, how_found, rejection_reason, created_at, user_id")
    .order("created_at", { ascending: false });

  if (status !== "all") {
    query = query.eq("status", status as "pending" | "approved" | "rejected");
  }

  const { data: submissions, error } = await query;

  console.log(submissions, error);
  if (error) {
    return <p className="text-sm text-red-500 py-4">Query error: {error.message}</p>;
  }
  return <SubmissionsTable submissions={submissions ?? []} />;
}

function TableSkeleton() {
  return (
    <div className="border border-neutral-200 rounded-xl overflow-hidden bg-white">
      <div className="h-9 bg-neutral-50/80 border-b border-neutral-100" />
      {[...Array(5)].map((_, i) => (
        <div key={i} className="grid grid-cols-12 gap-4 px-5 py-3.5 border-b border-neutral-100 last:border-0 items-center">
          <div className="col-span-3 space-y-1.5">
            <div className="h-3 w-28 rounded bg-neutral-100" />
            <div className="h-2.5 w-20 rounded bg-neutral-100" />
          </div>
          <div className="col-span-2"><div className="h-3 w-24 rounded bg-neutral-100" /></div>
          <div className="col-span-2"><div className="h-3 w-16 rounded bg-neutral-100" /></div>
          <div className="col-span-2"><div className="h-3 w-20 rounded bg-neutral-100" /></div>
          <div className="col-span-2"><div className="h-5 w-16 rounded bg-neutral-100" /></div>
          <div className="col-span-1 flex justify-end"><div className="h-3 w-10 rounded bg-neutral-100" /></div>
        </div>
      ))}
    </div>
  );
}

async function AdminPageContent({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status = "pending" } = await searchParams;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-lg font-semibold text-neutral-900">Submissions</h1>
        <div className="flex gap-1 p-1 bg-neutral-100 rounded-lg">
          {["pending", "approved", "rejected", "all"].map((s) => (
            <a
              key={s}
              href={`/admin?status=${s}`}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors capitalize ${
                status === s ? "bg-white text-neutral-900 shadow-sm" : "text-neutral-500 hover:text-neutral-900"
              }`}
            >
              {s}
            </a>
          ))}
        </div>
      </div>
      <Suspense fallback={<TableSkeleton />}>
        <SubmissionsContent status={status} />
      </Suspense>
    </div>
  );
}

export default function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  return (
    <Suspense fallback={<div className="text-sm text-neutral-400">Loading…</div>}>
      <AdminPageContent searchParams={searchParams} />
    </Suspense>
  );
}
