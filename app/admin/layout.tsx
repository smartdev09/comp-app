export const dynamic = "force-dynamic";

import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

async function AdminEmail() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return <p className="text-xs text-neutral-400">{user?.email}</p>;
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900">
      <header className="bg-white border-b border-neutral-200">
        <div className="mx-auto max-w-6xl px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/" className="text-sm font-semibold tracking-tight text-neutral-900">SalaryPK</Link>
            <span className="text-xs px-2 py-0.5 rounded-md bg-neutral-900 text-white font-medium">Admin</span>
            <nav className="flex items-center gap-4">
              <Link href="/admin" className="text-sm text-neutral-500 hover:text-neutral-900 transition-colors">Submissions</Link>
              <Link href="/admin/companies" className="text-sm text-neutral-500 hover:text-neutral-900 transition-colors">Companies</Link>
              <Link href="/admin/roles" className="text-sm text-neutral-500 hover:text-neutral-900 transition-colors">Roles</Link>
            </nav>
          </div>
          <Suspense fallback={<div className="w-32 h-3 rounded bg-neutral-100 animate-pulse" />}>
            <AdminEmail />
          </Suspense>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-8">
        {children}
      </main>
    </div>
  );
}
