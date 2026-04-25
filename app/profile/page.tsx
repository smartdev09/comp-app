export const dynamic = "force-dynamic";

import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { AlertsManager } from "@/components/profile/alerts-manager";
import { SubscriptionToggle } from "@/components/profile/subscription-toggle";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-PK", {
    year: "numeric", month: "short", day: "numeric",
  });
}

export default async function ProfilePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const [submissionRes, alertsRes, subscriptionRes] = await Promise.all([
    supabase
      .from("salary_submissions")
      .select("id, status, expires_at, rejection_reason, created_at, company_raw, title, level")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("salary_alerts")
      .select("id, city, company_id, role_id, companies(canonical_name), roles(canonical_name), created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: true }),
    supabase
      .from("email_subscriptions")
      .select("id, unsubscribed_at")
      .eq("user_id", user.id)
      .maybeSingle(),
  ]);

  const submission = submissionRes.data;
  const alerts = (alertsRes.data ?? []) as Array<{
    id: string;
    city: string | null;
    company_id: string | null;
    role_id: string | null;
    companies: { canonical_name: string } | null;
    roles: { canonical_name: string } | null;
  }>;
  const subscription = subscriptionRes.data;
  const isSubscribed = !!subscription && !subscription.unsubscribed_at;

  const isExpired = submission?.status === "approved" && submission.expires_at
    ? new Date(submission.expires_at) < new Date()
    : false;

  return (
    <div className="min-h-screen bg-white text-neutral-900 flex flex-col">
      <SiteHeader />

      <main className="mx-auto w-full max-w-2xl px-6 py-12 flex-1 space-y-8">
        <div>
          <h1 className="text-lg font-semibold text-neutral-900">Account</h1>
          <p className="text-sm text-neutral-400 mt-0.5">{user.email}</p>
        </div>

        {/* Submission status */}
        <section className="rounded-xl border border-neutral-200 p-5 space-y-4">
          <p className="text-xs font-medium text-neutral-400 uppercase tracking-wider">Submission</p>

          {!submission && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-neutral-500">No submission yet.</p>
              <Link
                href="/submit"
                className="px-4 py-2 bg-neutral-900 text-white text-sm font-semibold rounded-lg hover:bg-neutral-700 transition-colors"
              >
                Submit salary
              </Link>
            </div>
          )}

          {submission && (
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-neutral-900">
                    {submission.company_raw} — {submission.title}
                  </p>
                  <p className="text-xs text-neutral-400 mt-0.5">
                    Submitted {formatDate(submission.created_at)}
                  </p>
                </div>
                <StatusBadge status={submission.status} expired={isExpired} />
              </div>

              {submission.status === "approved" && !isExpired && submission.expires_at && (
                <p className="text-xs text-neutral-400">
                  Access expires {formatDate(submission.expires_at)}
                </p>
              )}

              {submission.status === "rejected" && (
                <div className="rounded-lg border border-red-100 bg-red-50 px-3 py-2.5 text-xs text-red-700 space-y-2">
                  {submission.rejection_reason && <p>{submission.rejection_reason}</p>}
                  <Link href="/submit" className="font-semibold underline underline-offset-2">
                    Resubmit →
                  </Link>
                </div>
              )}

              {isExpired && (
                <div className="rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2.5 text-xs text-neutral-600 space-y-2">
                  <p>Your 12-month access has expired.</p>
                  <Link href="/submit" className="font-semibold underline underline-offset-2">
                    Resubmit to unlock →
                  </Link>
                </div>
              )}
            </div>
          )}
        </section>

        {/* Alerts */}
        <section className="rounded-xl border border-neutral-200 p-5">
          <AlertsManager initialAlerts={alerts} />
        </section>

        {/* Email subscription */}
        <section className="rounded-xl border border-neutral-200 p-5">
          <p className="text-xs font-medium text-neutral-400 uppercase tracking-wider mb-4">Notifications</p>
          <SubscriptionToggle subscribed={isSubscribed} email={user.email!} />
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}

function StatusBadge({ status, expired }: { status: string; expired: boolean }) {
  if (expired) {
    return (
      <span className="text-xs px-2 py-0.5 rounded-md border border-neutral-200 bg-neutral-50 text-neutral-500 font-medium whitespace-nowrap">
        Expired
      </span>
    );
  }
  const styles: Record<string, string> = {
    pending: "bg-yellow-50 text-yellow-700 border-yellow-200",
    approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
    rejected: "bg-red-50 text-red-700 border-red-200",
  };
  return (
    <span className={`text-xs px-2 py-0.5 rounded-md border font-medium capitalize whitespace-nowrap ${styles[status] ?? ""}`}>
      {status}
    </span>
  );
}
