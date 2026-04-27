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

  const { count } = await supabase
    .from("salary_submissions")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id)
    .eq("status", "approved");

  if ((count ?? 0) > 0) {
    redirect("/");
  }

  return <>{children}</>;
}
