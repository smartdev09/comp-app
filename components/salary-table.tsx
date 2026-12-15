import Image from "next/image";
import Link from "next/link";
import { Lock, ArrowRight, Info } from "lucide-react";
import { AddAlertButton } from "@/components/add-alert-button";
import { PaywallTracker } from "@/components/paywall-tracker";
import {
  type ProcessedRow,
  type SalaryTableVariant,
  LEVEL_LABEL,
  WORK_TYPE_LABEL,
  SUBMISSION_TYPE_LABEL,
  TYPE_STYLES,
  formatSalary,
  formatYearsExp,
  formatOfferDate,
} from "@/lib/salary-helpers";

// ─── Props ────────────────────────────────────────────────────────────────────

type SalaryTableProps = {
  rows: ProcessedRow[];       // already sliced to visible rows
  lockedCount: number;        // 0 when user has full access
  variant?: SalaryTableVariant;
  showAlerts?: boolean;       // show AddAlertButton per row (homepage only)
  viewAllHref?: string;       // if set, shows "View larger version" on mobile when unlocked
};

// ─── Locked modal (shared) ────────────────────────────────────────────────────

function LockedModal({ lockedCount }: { lockedCount: number }) {
  return (
    <div className="flex flex-col items-center gap-4 text-center px-6 py-5 bg-white border border-neutral-200 shadow-sm max-w-xs w-[calc(100%-2rem)]">
      <PaywallTracker lockedCount={lockedCount} />
      <div className="w-9 h-9 rounded-xl bg-neutral-100 flex items-center justify-center">
        <Lock className="w-4 h-4 text-neutral-600" />
      </div>
      <div>
        <p className="text-sm font-semibold text-neutral-900">
          {lockedCount} {lockedCount === 1 ? "salary" : "salaries"} locked
        </p>
        <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
          submit your salary to unlock everything for 1 year.
        </p>
      </div>
      <Link
        href="/submit"
        className="w-full flex items-center justify-center gap-1.5 px-4 py-2 bg-neutral-900 text-white text-sm font-semibold rounded-lg hover:bg-neutral-700 transition-colors"
      >
        submit &amp; unlock <ArrowRight className="w-3.5 h-3.5" />
      </Link>
    </div>
  );
}

// ─── Desktop table ────────────────────────────────────────────────────────────

function DesktopTable({ rows, lockedCount, variant, showAlerts }: {
  rows: ProcessedRow[];
  lockedCount: number;
  variant: SalaryTableVariant;
  showAlerts: boolean;
}) {
  const isCompany = variant === "company";

  const offerDateTooltip = "the date on the salary slip — reflects what this person was earning at that point in time.";

  const headers = isCompany
    ? [
        { label: "role & level", span: "col-span-3" },
        { label: "location",     span: "col-span-2" },
        { label: "offer date",   span: "col-span-2", tooltip: offerDateTooltip },
        { label: "work type",    span: "col-span-2" },
        { label: "monthly",      span: "col-span-3 text-right" },
      ]
    : [
        { label: variant === "role" ? "company" : "company & role", span: "col-span-3" },
        { label: "level",      span: "col-span-1" },
        { label: "location",   span: "col-span-2" },
        { label: "offer date", span: "col-span-2", tooltip: offerDateTooltip },
        { label: variant === "role" ? "work type" : "type", span: "col-span-2" },
        { label: "monthly",    span: "col-span-2 text-right" },
      ];

  return (
    <div className="hidden sm:block border border-neutral-200 overflow-hidden">
      <div className="overflow-x-auto">
        <div className="min-w-[640px]">

          {/* Header */}
          <div className="grid grid-cols-12 gap-4 px-5 py-2.5 border-b border-[#c8e83a]/60 bg-[#E4FF70]/80">
            {headers.map(({ label, span, tooltip }) => (
              <div key={label} className={`${span} text-[11px] font-medium text-neutral-500 tracking-wider`}>
                {tooltip ? (
                  <div className="relative group inline-flex items-center gap-1">
                    <span>{label}</span>
                    <Info className="w-3 h-3 text-neutral-400 cursor-help flex-shrink-0" />
                    <div className="absolute top-full left-0 mt-1.5 hidden group-hover:block w-56 px-3 py-2 bg-neutral-900 text-white text-[11px] font-normal leading-relaxed rounded-lg shadow-lg z-20 pointer-events-none normal-case tracking-normal">
                      {tooltip}
                      <div className="absolute -top-1 left-2 w-2 h-2 bg-neutral-900 rotate-45" />
                    </div>
                  </div>
                ) : label}
              </div>
            ))}
          </div>

          {/* Data rows */}
          {rows.map((row, i) => (
            <div
              key={row.id}
              className={`grid grid-cols-12 gap-4 px-5 py-4 items-center hover:bg-neutral-50/60 transition-colors ${
                i < rows.length - 1 || lockedCount > 0 ? "border-b border-neutral-100" : ""
              }`}
            >
              {isCompany ? (
                <DesktopRowCompanyVariant row={row} />
              ) : (
                <DesktopRowStandardVariant row={row} variant={variant} showAlerts={showAlerts} />
              )}
            </div>
          ))}

          {/* Locked skeleton + overlay */}
          {lockedCount > 0 && (
            <div className="gated-rows relative" data-nosnippet>
              {[...Array(Math.min(lockedCount, 5))].map((_, i) => (
                <div key={i} className="grid grid-cols-12 gap-4 px-5 py-5 items-center border-t border-neutral-100 select-none pointer-events-none opacity-40">
                  {isCompany ? <DesktopSkeletonCompany /> : <DesktopSkeletonStandard />}
                </div>
              ))}
              <div className="bg-salary-glow absolute inset-0 flex items-center justify-center">
                <LockedModal lockedCount={lockedCount} />
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

function DesktopRowStandardVariant({ row, variant, showAlerts }: {
  row: ProcessedRow;
  variant: SalaryTableVariant;
  showAlerts: boolean;
}) {
  return (
    <>
      {/* Col 1 — Company & Role */}
      <div className="col-span-3 flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-neutral-100 flex items-center justify-center text-[11px] font-semibold text-neutral-500 flex-shrink-0 overflow-hidden">
          {row.logoUrl
            ? <Image src={row.logoUrl} alt={row.companyName ?? ""} className="w-full h-full object-contain p-1" width={40} height={40} />
            : (row.initials ?? "—")}
        </div>
        <div className="min-w-0">
          {variant === "role" && row.companySlug ? (
            <Link href={`/companies/${row.companySlug}`} className="text-sm font-medium text-neutral-900 hover:underline leading-none truncate block">
              {row.companyName}
            </Link>
          ) : (
            <p className="text-sm font-medium text-neutral-900 leading-none truncate">{row.companyName}</p>
          )}
          <p className="text-xs text-neutral-400 mt-1 truncate">{row.title}</p>
        </div>
      </div>

      {/* Col 2 — Level */}
      <div className="col-span-1">
        <span className="text-xs px-2 py-0.5 rounded-md bg-neutral-100 text-neutral-600 font-medium">
          {LEVEL_LABEL[row.level] ?? row.level}
        </span>
      </div>

      {/* Col 3 — Location */}
      <div className="col-span-2">
        <p className="text-sm text-neutral-700">{row.city}</p>
      </div>

      {/* Col 4 — Offer date */}
      <div className="col-span-2">
        {formatOfferDate(row.offer_date)
          ? <p className="text-sm text-neutral-700">{formatOfferDate(row.offer_date)}</p>
          : <p className="text-sm text-neutral-300">—</p>
        }
      </div>

      {/* Col 5 — Type / Work type */}
      <div className="col-span-2">
        {variant === "home" && row.submission_type ? (
          <span className={`text-xs ${TYPE_STYLES[row.submission_type] ?? "text-neutral-400"}`}>
            {SUBMISSION_TYPE_LABEL[row.submission_type] ?? row.submission_type}
          </span>
        ) : variant === "role" ? (
          <p className="text-xs text-neutral-500">{WORK_TYPE_LABEL[row.work_type] ?? row.work_type}</p>
        ) : null}
      </div>

      {/* Col 6 — Monthly */}
      <div className="col-span-2 flex items-center justify-end gap-2">
        {showAlerts && (
          <AddAlertButton
            companyId={row.company_id ?? null}
            roleId={row.role_id ?? null}
            city={row.city}
          />
        )}
        <div className="text-right">
          <p className="text-sm font-semibold text-neutral-900 tabular-nums">
            <span className="text-neutral-400 font-normal mr-0.5">{row.currency}</span>
            {formatSalary(row.salary_amount)}
          </p>
          {row.years_experience != null && (
            <p className="text-xs text-neutral-400 mt-0.5">{formatYearsExp(row.years_experience)} exp</p>
          )}
        </div>
      </div>
    </>
  );
}

function DesktopRowCompanyVariant({ row }: { row: ProcessedRow }) {
  return (
    <>
      {/* Col 1 — Role & Level */}
      <div className="col-span-3">
        <p className="text-sm font-medium text-neutral-900">{row.title}</p>
        <span className="text-xs px-1.5 py-0.5 rounded-md bg-neutral-100 text-neutral-600 font-medium mt-1 inline-block">
          {LEVEL_LABEL[row.level] ?? row.level}
        </span>
      </div>

      {/* Col 2 — Location */}
      <div className="col-span-2">
        <p className="text-sm text-neutral-700">{row.city}</p>
      </div>

      {/* Col 3 — Offer date */}
      <div className="col-span-2">
        {formatOfferDate(row.offer_date)
          ? <p className="text-sm text-neutral-700">{formatOfferDate(row.offer_date)}</p>
          : <p className="text-sm text-neutral-300">—</p>
        }
      </div>

      {/* Col 4 — Work type */}
      <div className="col-span-2">
        <p className="text-xs text-neutral-500">{WORK_TYPE_LABEL[row.work_type] ?? row.work_type}</p>
      </div>

      {/* Col 5 — Monthly */}
      <div className="col-span-3 text-right">
        <p className="text-sm font-semibold text-neutral-900 tabular-nums">
          <span className="text-neutral-400 font-normal mr-0.5">{row.currency}</span>
          {formatSalary(row.salary_amount)}
        </p>
        {row.years_experience != null && (
          <p className="text-xs text-neutral-400 mt-0.5">{formatYearsExp(row.years_experience)} exp</p>
        )}
      </div>
    </>
  );
}

function DesktopSkeletonStandard() {
  return (
    <>
      <div className="col-span-3 flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-neutral-100 flex-shrink-0" />
        <div className="space-y-1.5">
          <div className="h-3 w-24 rounded bg-neutral-200" />
          <div className="h-2.5 w-16 rounded bg-neutral-100" />
        </div>
      </div>
      <div className="col-span-1"><div className="h-5 w-12 rounded bg-neutral-100" /></div>
      <div className="col-span-2"><div className="h-3 w-14 rounded bg-neutral-100" /></div>
      <div className="col-span-2"><div className="h-3 w-16 rounded bg-neutral-100" /></div>
      <div className="col-span-2"><div className="h-3 w-18 rounded bg-neutral-100" /></div>
      <div className="col-span-2 flex justify-end"><div className="h-3 w-20 rounded bg-neutral-100" /></div>
    </>
  );
}

function DesktopSkeletonCompany() {
  return (
    <>
      <div className="col-span-3 space-y-1.5">
        <div className="h-3 w-24 rounded bg-neutral-200" />
        <div className="h-2.5 w-12 rounded bg-neutral-100" />
      </div>
      <div className="col-span-2"><div className="h-3 w-14 rounded bg-neutral-100" /></div>
      <div className="col-span-2"><div className="h-3 w-16 rounded bg-neutral-100" /></div>
      <div className="col-span-2"><div className="h-3 w-12 rounded bg-neutral-100" /></div>
      <div className="col-span-3 flex justify-end"><div className="h-3 w-20 rounded bg-neutral-100" /></div>
    </>
  );
}

// ─── Mobile card list ─────────────────────────────────────────────────────────

function MobileTable({ rows, lockedCount, variant }: {
  rows: ProcessedRow[];
  lockedCount: number;
  variant: SalaryTableVariant;
}) {
  const isCompany = variant === "company";

  return (
    <div className="sm:hidden border border-neutral-200 rounded-xl overflow-hidden bg-white">
      {rows.map((row, i) => {
        const meta: string[] = [];
        if (isCompany) {
          if (row.level) meta.push(LEVEL_LABEL[row.level] ?? row.level);
          if (row.years_experience != null) meta.push(`${formatYearsExp(row.years_experience)} exp`);
          if (row.city) meta.push(row.city);
          if (row.work_type) meta.push(WORK_TYPE_LABEL[row.work_type] ?? row.work_type);
          if (row.offer_date) { const d = formatOfferDate(row.offer_date); if (d) meta.push(d); }
        } else {
          if (row.level) meta.push(LEVEL_LABEL[row.level] ?? row.level);
          if (row.years_experience != null) meta.push(`${formatYearsExp(row.years_experience)} exp`);
          if (row.city) meta.push(row.city);
          if (row.work_type) meta.push(WORK_TYPE_LABEL[row.work_type] ?? row.work_type);
          if (row.submission_type && variant === "home") meta.push(SUBMISSION_TYPE_LABEL[row.submission_type] ?? row.submission_type);
          if (row.offer_date && variant !== "home") { const d = formatOfferDate(row.offer_date); if (d) meta.push(d); }
        }

        return (
          <div
            key={row.id}
            className={`flex items-center justify-between gap-3 px-4 py-3.5 ${i < rows.length - 1 || lockedCount > 0 ? "border-b border-neutral-100" : ""}`}
          >
            {/* Left — identity */}
            <div className="flex items-center gap-3 min-w-0">
              {!isCompany && (
                <div className="w-8 h-8 rounded-md bg-neutral-100 flex items-center justify-center text-[10px] font-semibold text-neutral-500 flex-shrink-0 overflow-hidden">
                  {row.logoUrl
                    ? <Image src={row.logoUrl} alt={row.companyName ?? ""} className="w-full h-full object-contain p-0.5" width={32} height={32} />
                    : (row.initials ?? "—")}
                </div>
              )}
              <div className="min-w-0">
                {isCompany ? (
                  <p className="text-sm font-medium text-neutral-900 truncate">{row.title}</p>
                ) : variant === "role" && row.companySlug ? (
                  <Link href={`/companies/${row.companySlug}`} className="text-sm font-medium text-neutral-900 truncate block hover:underline">
                    {row.companyName}
                  </Link>
                ) : (
                  <p className="text-sm font-medium text-neutral-900 truncate">{row.companyName ?? row.title}</p>
                )}
                <p className="text-xs text-neutral-400 mt-0.5 leading-relaxed truncate">{meta.join(" · ")}</p>
              </div>
            </div>

            {/* Right — salary */}
            <div className="text-right flex-shrink-0">
              <p className="text-sm font-semibold text-neutral-900 tabular-nums">
                <span className="text-neutral-400 font-normal text-xs mr-0.5">{row.currency}</span>
                {formatSalary(row.salary_amount)}
              </p>
            </div>
          </div>
        );
      })}

      {/* Locked placeholder rows */}
      {lockedCount > 0 && (
        <div className="gated-rows relative" data-nosnippet>
          {[...Array(Math.min(lockedCount, 3))].map((_, i) => (
            <div key={i} className="flex items-center justify-between gap-3 px-4 py-3.5 border-t border-neutral-100 select-none pointer-events-none">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                {!isCompany && <div className="w-8 h-8 rounded-md bg-neutral-200 blur-[2px] flex-shrink-0" />}
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="h-3 w-32 rounded bg-neutral-200 blur-[2px]" />
                  <div className="h-2.5 w-44 rounded bg-neutral-100 blur-[2px]" />
                </div>
              </div>
              <div className="h-3 w-20 rounded bg-neutral-200 blur-[2px] flex-shrink-0" />
            </div>
          ))}
          <div className="absolute inset-0 flex items-center justify-center bg-white/60">
            <div className="flex items-center gap-2 text-xs text-neutral-500">
              <Lock className="w-3.5 h-3.5" />
              {lockedCount} more {lockedCount === 1 ? "salary" : "salaries"} locked
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Main export ──────────────────────────────────────────────────────────────

export function SalaryTable({
  rows,
  lockedCount,
  variant = "home",
  showAlerts = false,
}: SalaryTableProps) {
  return (
    <>
      <DesktopTable rows={rows} lockedCount={lockedCount} variant={variant} showAlerts={showAlerts} />

      <MobileTable rows={rows} lockedCount={lockedCount} variant={variant} />

      {/* Mobile: locked CTA banner */}
      {lockedCount > 0 && (
        <div className="sm:hidden mt-3 flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-neutral-200 bg-white">
          <p className="text-xs text-neutral-500 leading-relaxed">
            submit your salary to unlock{" "}
            <span className="font-semibold text-neutral-900">{lockedCount} more</span> for 1 year.
          </p>
          <Link
            href="/submit"
            className="flex-shrink-0 flex items-center gap-1 px-3 py-1.5 bg-neutral-900 text-white text-xs font-semibold rounded-lg hover:bg-neutral-700 transition-colors whitespace-nowrap"
          >
            unlock <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      )}
    </>
  );
}
