"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";

type Variant = "company" | "role" | "industry";

interface SalaryRow {
  id: string;
  salary_amount: number;
  level: string;
  city: string;
  work_type: string;
  currency: string;
  title: string;
  companies?: { canonical_name: string; slug?: string };
  roles?: { canonical_name: string; slug?: string };
}

interface SalaryUnlockProps {
  fetchUrl: string;
  publicCount: number;
  lockedCount: number;
  variant: Variant;
}

const LEVEL_LABEL: Record<string, string> = {
  junior: "Junior", mid: "Mid", senior: "Senior", staff: "Staff", principal: "Principal",
};
const WORK_TYPE_LABEL: Record<string, string> = {
  remote: "Remote", hybrid: "Hybrid", on_site: "On-site",
};

function initials(name: string) {
  return name.split(/\s+/).map((w) => w[0]).join("").toUpperCase().slice(0, 2);
}

function PlaceholderRow({ variant }: { variant: Variant }) {
  if (variant === "company") {
    return (
      <div data-nosnippet className="grid grid-cols-12 gap-4 px-5 py-5 items-center border-t border-neutral-100 select-none pointer-events-none opacity-40">
        <div className="col-span-4 flex gap-3 items-center">
          <div className="space-y-1.5">
            <div className="h-3 w-28 rounded bg-neutral-200" />
            <div className="h-2.5 w-14 rounded bg-neutral-100" />
          </div>
        </div>
        <div className="col-span-3"><div className="h-3 w-16 rounded bg-neutral-100" /></div>
        <div className="col-span-2"><div className="h-3 w-14 rounded bg-neutral-100" /></div>
        <div className="col-span-3 flex justify-end"><div className="h-3 w-20 rounded bg-neutral-100" /></div>
      </div>
    );
  }
  return (
    <div data-nosnippet className="grid grid-cols-12 gap-4 px-5 py-5 items-center border-t border-neutral-100 select-none pointer-events-none opacity-40">
      <div className="col-span-4 flex gap-3 items-center">
        <div className="w-8 h-8 rounded-md bg-neutral-100 flex-shrink-0" />
        <div className="space-y-1.5">
          <div className="h-3 w-24 rounded bg-neutral-200" />
          <div className="h-2.5 w-16 rounded bg-neutral-100" />
        </div>
      </div>
      <div className="col-span-2"><div className="h-5 w-12 rounded bg-neutral-100" /></div>
      <div className="col-span-2"><div className="h-3 w-16 rounded bg-neutral-100" /></div>
      <div className="col-span-2"><div className="h-3 w-14 rounded bg-neutral-100" /></div>
      <div className="col-span-2 flex justify-end"><div className="h-3 w-20 rounded bg-neutral-100" /></div>
    </div>
  );
}

function UnlockedRow({ row, variant }: { row: SalaryRow; variant: Variant }) {
  if (variant === "company") {
    return (
      <div className="grid grid-cols-12 gap-4 px-5 py-4 items-center border-t border-neutral-100 hover:bg-neutral-50/60 transition-colors">
        <div className="col-span-4">
          <p className="text-sm font-medium text-neutral-900">{row.title}</p>
          <span className="text-xs px-1.5 py-0.5 rounded-md bg-neutral-100 text-neutral-600 font-medium mt-1 inline-block">
            {LEVEL_LABEL[row.level] ?? row.level}
          </span>
        </div>
        <div className="col-span-3"><p className="text-sm text-neutral-700">{row.city}</p></div>
        <div className="col-span-2"><p className="text-xs text-neutral-500">{WORK_TYPE_LABEL[row.work_type] ?? row.work_type}</p></div>
        <div className="col-span-3 text-right">
          <p className="text-sm font-semibold text-neutral-900 tabular-nums">
            {row.salary_amount.toLocaleString("en-PK", { maximumFractionDigits: 0 })}
          </p>
          <p className="text-xs text-neutral-400">{row.currency}</p>
        </div>
      </div>
    );
  }

  const coName = row.companies?.canonical_name;
  return (
    <div className="grid grid-cols-12 gap-4 px-5 py-4 items-center border-t border-neutral-100 hover:bg-neutral-50/60 transition-colors">
      <div className="col-span-4 flex items-center gap-3">
        <div className="w-8 h-8 rounded-md bg-neutral-100 flex items-center justify-center text-[10px] font-semibold text-neutral-500 flex-shrink-0">
          {coName ? initials(coName) : "?"}
        </div>
        <div>
          <p className="text-sm font-medium text-neutral-900">{coName ?? "—"}</p>
          <p className="text-xs text-neutral-400 mt-0.5">{row.title}</p>
        </div>
      </div>
      <div className="col-span-2">
        <span className="text-xs px-1.5 py-0.5 rounded-md bg-neutral-100 text-neutral-600 font-medium">
          {LEVEL_LABEL[row.level] ?? row.level}
        </span>
      </div>
      <div className="col-span-2"><p className="text-sm text-neutral-700">{row.city}</p></div>
      <div className="col-span-2"><p className="text-xs text-neutral-500">{WORK_TYPE_LABEL[row.work_type] ?? row.work_type}</p></div>
      <div className="col-span-2 text-right">
        <p className="text-sm font-semibold text-neutral-900 tabular-nums">
          {row.salary_amount.toLocaleString("en-PK", { maximumFractionDigits: 0 })}
        </p>
        <p className="text-xs text-neutral-400">{row.currency}</p>
      </div>
    </div>
  );
}

export function SalaryUnlock({ fetchUrl, publicCount, lockedCount, variant }: SalaryUnlockProps) {
  const [status, setStatus] = useState<"loading" | "no-access" | "unlocked">("loading");
  const [rows, setRows] = useState<SalaryRow[]>([]);

  useEffect(() => {
    let cancelled = false;

    async function check() {
      try {
        const res = await fetch("/api/me/access", { credentials: "include" });
        if (!res.ok || cancelled) { setStatus("no-access"); return; }
        const { hasAccess } = await res.json();
        if (!hasAccess || cancelled) { setStatus("no-access"); return; }

        const dataRes = await fetch(fetchUrl, { credentials: "include" });
        if (!dataRes.ok || cancelled) { setStatus("no-access"); return; }
        const { rows: fullRows } = await dataRes.json();
        if (cancelled) return;
        setRows((fullRows as SalaryRow[]).slice(publicCount));
        setStatus("unlocked");
      } catch {
        if (!cancelled) setStatus("no-access");
      }
    }

    check();
    return () => { cancelled = true; };
  }, [fetchUrl, publicCount]);

  const placeholders = Array.from({ length: Math.min(lockedCount, 5) });

  if (status === "loading") {
    return (
      <div className="gated-rows relative">
        {placeholders.map((_, i) => <PlaceholderRow key={i} variant={variant} />)}
      </div>
    );
  }

  if (status === "unlocked" && rows.length > 0) {
    return (
      <div>
        <div className="flex items-center gap-2 px-5 py-3 bg-[#E4FF70]/60 border-t border-[#c8e83a]/60">
          <CheckCircle2 className="w-4 h-4 text-neutral-700 flex-shrink-0" />
          <p className="text-xs font-medium text-neutral-700">
            Full access unlocked. Thank you for your contribution
          </p>
        </div>
        {rows.map((row) => <UnlockedRow key={row.id} row={row} variant={variant} />)}
      </div>
    );
  }

  return (
    <div className="gated-rows relative">
      {placeholders.map((_, i) => <PlaceholderRow key={i} variant={variant} />)}
      <div className="bg-salary-glow absolute inset-0 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 text-center px-6 py-5 rounded-xl bg-white border border-neutral-200 shadow-sm max-w-xs">
          <div className="w-9 h-9 rounded-xl bg-neutral-100 flex items-center justify-center text-lg">🔒</div>
          <div>
            <p className="text-sm font-semibold text-neutral-900">
              {lockedCount} {lockedCount === 1 ? "salary" : "salaries"} locked
            </p>
            <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
              Submit your salary to unlock everything for 1 year.
            </p>
          </div>
          <Link
            href="/submit"
            className="w-full flex items-center justify-center gap-1.5 px-4 py-2 bg-neutral-900 text-white text-sm font-semibold rounded-lg hover:bg-neutral-700 transition-colors"
          >
            Submit & unlock <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
