import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SITE_URL } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Submit your salary",
  description:
    "Share your verified salary anonymously. Upload your salary slip and unlock access to all verified salaries for 1 year.",
  alternates: { canonical: `${SITE_URL}/submit` },
};

export default async function SubmitLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login?next=/submit");
  }

  // Block users who already have an active (non-expired) approved submission.
  // Expired users must be allowed through so they can resubmit to renew access.
  const { data: activeApproval } = await supabase
    .from("salary_submissions")
    .select("expires_at")
    .eq("user_id", user.id)
    .eq("status", "approved")
    .limit(1)
    .maybeSingle();

  const hasActiveAccess =
    activeApproval !== null &&
    (!activeApproval.expires_at || new Date(activeApproval.expires_at) >= new Date());

  if (hasActiveAccess) {
    redirect("/");
  }

  return <>{children}</>;
}
