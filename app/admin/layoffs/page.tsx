import { Suspense } from "react";
import { createAdminClient } from "@/lib/supabase/admin";
import { LAYOFFS } from "@/lib/layoffs-data";
import { layoffKey } from "@/lib/layoff-alerts";
import { LayoffNotifyButton } from "@/components/admin/layoff-notify-button";
import { LayoffReportDismiss } from "@/components/admin/layoff-report-dismiss";

async function LayoffsContent() {
  const admin = createAdminClient();

  const [{ count, error: countError }, { data: sent, error: sentError }] = await Promise.all([
    admin
      .from("layoff_subscribers")
      .select("id", { count: "exact", head: true })
      .not("confirmed_at", "is", null)
      .is("unsubscribed_at", null),
    admin.from("layoff_notifications").select("layoff_key, sent_at, recipient_count"),
  ]);

  if (countError || sentError) {
    return (
      <p className="text-sm text-red-500 py-4">
        query error: {(countError ?? sentError)!.message}
      </p>
    );
  }

  const subscriberCount = count ?? 0;
  const sentByKey = new Map((sent ?? []).map((s) => [s.layoff_key, s]));

  return (
    <>
      <p className="text-sm text-neutral-500 mb-4">
        {subscriberCount} confirmed subscriber{subscriberCount === 1 ? "" : "s"}. add the entry to{" "}
        <code className="text-xs">lib/layoffs-data.ts</code> and deploy, then notify from here.
      </p>
      <div className="border border-neutral-200 rounded-xl overflow-hidden bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-neutral-50/80 border-b border-neutral-100 text-xs text-neutral-500">
              <th className="px-5 py-2.5 text-left font-medium">company</th>
              <th className="px-5 py-2.5 text-left font-medium">date</th>
              <th className="px-5 py-2.5 text-right font-medium">alert</th>
            </tr>
          </thead>
          <tbody>
            {LAYOFFS.map((l) => {
              const key = layoffKey(l);
              const done = sentByKey.get(key);
              return (
                <tr key={key} className="border-b border-neutral-100 last:border-0">
                  <td className="px-5 py-3 font-medium text-neutral-900">{l.company}</td>
                  <td className="px-5 py-3 text-neutral-500">{l.date ?? "—"}</td>
                  <td className="px-5 py-3 text-right">
                    {done ? (
                      <span className="text-xs text-neutral-400">
                        sent to {done.recipient_count} · {new Date(done.sent_at).toLocaleDateString()}
                      </span>
                    ) : (
                      <LayoffNotifyButton
                        layoffKey={key}
                        company={l.company}
                        subscriberCount={subscriberCount}
                      />
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}

async function ReportsContent() {
  const admin = createAdminClient();
  const { data: reports, error } = await admin
    .from("layoff_reports")
    .select("id, company, happened_at, details, source_url, source_file_key, created_at")
    .is("reviewed_at", null)
    .order("created_at", { ascending: false });

  if (error) return <p className="text-sm text-red-500 py-4">query error: {error.message}</p>;
  if (!reports?.length) return <p className="text-sm text-neutral-400">no reports waiting.</p>;

  return (
    <div className="space-y-3">
      {reports.map((r) => (
        <div key={r.id} className="rounded-xl border border-neutral-200 bg-white px-5 py-4">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-neutral-900">
                {r.company}
                {r.happened_at && <span className="font-normal text-neutral-500"> · {r.happened_at}</span>}
              </p>
              <p className="text-sm text-neutral-600 mt-1 whitespace-pre-wrap">{r.details}</p>
              {r.source_url && (
                <a
                  href={r.source_url}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="text-xs text-neutral-500 underline underline-offset-2 break-all mt-1 inline-block"
                >
                  {r.source_url}
                </a>
              )}
              {r.source_file_key && (
                <a
                  href={`/api/admin/layoffs/reports/${r.id}/source`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-xs text-neutral-500 underline underline-offset-2 mt-1"
                >
                  view uploaded file
                </a>
              )}
              <p className="text-xs text-neutral-400 mt-1">{new Date(r.created_at).toLocaleString()}</p>
            </div>
            <LayoffReportDismiss id={r.id} />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function AdminLayoffsPage() {
  return (
    <div className="space-y-10">
      <section>
        <h1 className="text-lg font-semibold text-neutral-900 mb-1">layoff reports</h1>
        <p className="text-sm text-neutral-500 mb-4">
          submitted from the public form. verify before adding anything to the tracker.
        </p>
        <Suspense fallback={<div className="text-sm text-neutral-400">loading…</div>}>
          <ReportsContent />
        </Suspense>
      </section>
      <section>
        <h2 className="text-lg font-semibold text-neutral-900 mb-2">layoff alerts</h2>
        <Suspense fallback={<div className="text-sm text-neutral-400">loading…</div>}>
          <LayoffsContent />
        </Suspense>
      </section>
    </div>
  );
}
