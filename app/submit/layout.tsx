import type { Metadata } from "next";
import { SITE_URL } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Submit your salary",
  description:
    "Share your verified salary anonymously. Upload your salary slip and unlock access to all verified salaries for 1 year.",
  alternates: { canonical: `${SITE_URL}/submit` },
};

export default function SubmitLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
