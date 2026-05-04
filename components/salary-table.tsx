import Image from "next/image";
import Link from "next/link";
import { Lock, ArrowRight, Maximize2 } from "lucide-react";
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
          Submit your salary to unlock everything for 1 year.
        </p>
      </div>
      <Link
        href="/submit"
        className="w-full flex items-center justify-center gap-1.5 px-4 py-2 bg-neutral-900 text-white text-sm font-semibold rounded-lg hover:bg-neutral-700 transition-colors"
      >
        Submit &amp; unlock <ArrowRight className="w-3.5 h-3.5" />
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

  const headers = isCompany
    ? [
        { label: "Role & Level", span: "col-span-4" },
        { label: "Location",     span: "col-span-3" },
        { label: "Work type",    span: "col-span-2" },
        { label: "Monthly",      span: "col-span-3 text-right" },
      ]
    : [
        { label: variant === "role" ? "Company" : "Company & Role", span: "col-span-4" },
        { label: "Level",    span: "col-span-2" },
        { label: "Location", span: "col-span-2" },
        { label: variant === "role" ? "Work type" : "Type", span: "col-span-2" },
        { label: "Monthly",  span: "col-span-2 text-right" },
      ];

  return (
    <div className="hidden sm:block border border-neutral-200 overflow-hidden">
      <div className="overflow-x-auto">
        <div className="min-w-[640px]">

          {/* Header */}
          <div className="grid grid-cols-12 gap-4 px-5 py-2.5 border-b border-[#c8e83a]/60 bg-[#E4FF70]/80">
            {headers.map(({ label, span }) => (
              <div key={label} className={`${span} text-[11px] font-medium text-neutral-500 uppercase tracking-wider`}>
                {label}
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
            <div className="relative">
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
      <div className="col-span-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-neutral-100 flex items-center justify-center text-[11px] font-semibold text-neutral-500 flex-shrink-0 overflow-hidden">
          {row.logoUrl
            ? <Image src={row.logoUrl} alt={row.companyName ?? ""} className="w-full h-full object-contain p-1" width={40} height={40} />
            : (row.initials ?? "—")}
        </div>
        <div>
          {variant === "role" && row.companySlug ? (
            <Link href={`/companies/${row.companySlug}`} className="text-sm font-medium text-neutral-900 hover:underline leading-none">
              {row.companyName}
            </Link>
          ) : (
            <p className="text-sm font-medium text-neutral-900 leading-none">{row.companyName}</p>
          )}
          <p className="text-xs text-neutral-400 mt-1">{row.title}</p>
        </div>
      </div>

      {/* Col 2 — Level */}
      <div className="col-span-2">
        <span className="text-xs px-2 py-0.5 rounded-md bg-neutral-100 text-neutral-600 font-medium">
          {LEVEL_LABEL[row.level] ?? row.level}
        </span>
      </div>

      {/* Col 3 — Location */}
      <div className="col-span-2">
        <p className="text-sm text-neutral-700">{row.city}</p>
        {variant === "role" && (
          <p className="text-xs text-neutral-400">{WORK_TYPE_LABEL[row.work_type] ?? row.work_type}</p>
        )}
        {variant === "home" && (
          <p className="text-xs text-neutral-400">{WORK_TYPE_LABEL[row.work_type] ?? row.work_type}</p>
        )}
      </div>

      {/* Col 4 — Type / Work type */}
      <div className="col-span-2">
        {variant === "home" && row.submission_type ? (
          <span className={`text-xs ${TYPE_STYLES[row.submission_type] ?? "text-neutral-400"}`}>
            {SUBMISSION_TYPE_LABEL[row.submission_type] ?? row.submission_type}
          </span>
        ) : variant === "role" ? (
          <p className="text-xs text-neutral-500">{WORK_TYPE_LABEL[row.work_type] ?? row.work_type}</p>
        ) : null}
      </div>

      {/* Col 5 — Monthly */}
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
      <div className="col-span-4">
        <p className="text-sm font-medium text-neutral-900">{row.title}</p>
        <span className="text-xs px-1.5 py-0.5 rounded-md bg-neutral-100 text-neutral-600 font-medium mt-1 inline-block">
          {LEVEL_LABEL[row.level] ?? row.level}
        </span>
      </div>

      {/* Col 2 — Location */}
      <div className="col-span-3">
        <p className="text-sm text-neutral-700">{row.city}</p>
      </div>

      {/* Col 3 — Work type */}
      <div className="col-span-2">
        <p className="text-xs text-neutral-500">{WORK_TYPE_LABEL[row.work_type] ?? row.work_type}</p>
      </div>

      {/* Col 4 — Monthly */}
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
      <div className="col-span-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-neutral-100 flex-shrink-0" />
        <div className="space-y-1.5">
          <div className="h-3 w-28 rounded bg-neutral-200" />
          <div className="h-2.5 w-20 rounded bg-neutral-100" />
        </div>
      </div>
      <div className="col-span-2"><div className="h-5 w-14 rounded bg-neutral-100" /></div>
      <div className="col-span-2"><div className="h-3 w-16 rounded bg-neutral-100" /></div>
      <div className="col-span-2"><div className="h-3 w-20 rounded bg-neutral-100" /></div>
      <div className="col-span-2 flex justify-end"><div className="h-3 w-20 rounded bg-neutral-100" /></div>
    </>
  );
}

function DesktopSkeletonCompany() {
  return (
    <>
      <div className="col-span-4 space-y-1.5">
        <div className="h-3 w-28 rounded bg-neutral-200" />
        <div className="h-2.5 w-14 rounded bg-neutral-100" />
      </div>
      <div className="col-span-3"><div className="h-3 w-16 rounded bg-neutral-100" /></div>
      <div className="col-span-2"><div className="h-3 w-14 rounded bg-neutral-100" /></div>
      <div className="col-span-3 flex justify-end"><div className="h-3 w-20 rounded bg-neutral-100" /></div>
    </>
  );
}

// ─── Mobile transposed table ──────────────────────────────────────────────────

function MobileTable({ rows, lockedCount, variant }: {
  rows: ProcessedRow[];
  lockedCount: number;
  variant: SalaryTableVariant;
}) {
  const isCompany = variant === "company";

  // Field rows definition per variant
  const fieldRows = isCompany
    ? [
        {
          label: "Role",
          renderCell: (row: ProcessedRow) => (
            <td key={row.id} className="px-3 py-3 border-r border-neutral-100 align-top">
              <p className="text-xs font-medium text-neutral-900 leading-tight">{row.title}</p>
              <span className="text-[11px] px-1.5 py-0.5 rounded-md bg-neutral-100 text-neutral-600 font-medium mt-0.5 inline-block">
                {LEVEL_LABEL[row.level] ?? row.level}
              </span>
            </td>
          ),
          lockedCell: () => (
            <td className="px-3 py-3 bg-neutral-50 border-l-2 border-neutral-200 select-none pointer-events-none align-top">
              <div className="space-y-1.5 opacity-30">
                <div className="h-2.5 w-20 rounded bg-neutral-300" />
                <div className="h-2 w-14 rounded bg-neutral-200" />
              </div>
            </td>
          ),
        },
        {
          label: "Location",
          renderCell: (row: ProcessedRow) => (
            <td key={row.id} className="px-3 py-3 border-r border-neutral-100">
              <p className="text-xs text-neutral-700">{row.city}</p>
            </td>
          ),
          lockedCell: () => (
            <td className="px-3 py-3 bg-neutral-50 border-l-2 border-neutral-200 select-none pointer-events-none">
              <div className="h-2.5 w-16 rounded bg-neutral-200 opacity-30" />
            </td>
          ),
        },
        {
          label: "Work type",
          renderCell: (row: ProcessedRow) => (
            <td key={row.id} className="px-3 py-3 border-r border-neutral-100">
              <p className="text-[11px] text-neutral-500">{WORK_TYPE_LABEL[row.work_type] ?? row.work_type}</p>
            </td>
          ),
          lockedCell: () => (
            <td className="px-3 py-3 bg-neutral-50 border-l-2 border-neutral-200 select-none pointer-events-none">
              <div className="h-3 w-14 rounded bg-neutral-200 opacity-30" />
            </td>
          ),
        },
        {
          label: "Monthly",
          renderCell: (row: ProcessedRow) => (
            <td key={row.id} className="px-3 py-3 border-r border-neutral-100">
              <p className="text-xs font-semibold text-neutral-900 tabular-nums">
                <span className="text-neutral-400 font-normal mr-0.5">{row.currency}</span>
                {formatSalary(row.salary_amount)}
              </p>
              {row.years_experience != null && (
                <p className="text-[11px] text-neutral-400 mt-0.5">{formatYearsExp(row.years_experience)} exp</p>
              )}
            </td>
          ),
          lockedCell: () => (
            <td className="px-3 py-3 bg-neutral-50 border-l-2 border-neutral-200 select-none pointer-events-none">
              <div className="h-3 w-20 rounded bg-neutral-300 opacity-30" />
            </td>
          ),
        },
      ]
    : [
        {
          label: "Company",
          renderCell: (row: ProcessedRow) => (
            <td key={row.id} className="px-3 py-3 border-r border-neutral-100 align-top">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-md bg-neutral-100 flex items-center justify-center text-[10px] font-semibold text-neutral-500 flex-shrink-0 overflow-hidden">
                  {row.logoUrl
                    ? <Image src={row.logoUrl} alt={row.companyName ?? ""} className="w-full h-full object-contain p-0.5" width={32} height={32} />
                    : (row.initials ?? "—")}
                </div>
                <div>
                  {variant === "role" && row.companySlug ? (
                    <Link href={`/companies/${row.companySlug}`} className="text-xs font-medium text-neutral-900 leading-tight hover:underline">
                      {row.companyName}
                    </Link>
                  ) : (
                    <p className="text-xs font-medium text-neutral-900 leading-tight">{row.companyName}</p>
                  )}
                  <p className="text-[11px] text-neutral-400 mt-0.5">{row.title}</p>
                </div>
              </div>
            </td>
          ),
          lockedCell: () => (
            <td className="px-3 py-3 bg-neutral-50 border-l-2 border-neutral-200 select-none pointer-events-none align-top">
              <div className="flex items-center gap-2 opacity-30">
                <div className="w-8 h-8 rounded-md bg-neutral-300 flex-shrink-0" />
                <div className="space-y-1.5">
                  <div className="h-2.5 w-20 rounded bg-neutral-300" />
                  <div className="h-2 w-14 rounded bg-neutral-200" />
                </div>
              </div>
            </td>
          ),
        },
        {
          label: "Level",
          renderCell: (row: ProcessedRow) => (
            <td key={row.id} className="px-3 py-3 border-r border-neutral-100">
              <span className="text-xs px-2 py-0.5 rounded-md bg-neutral-100 text-neutral-600 font-medium">
                {LEVEL_LABEL[row.level] ?? row.level}
              </span>
            </td>
          ),
          lockedCell: () => (
            <td className="px-3 py-3 bg-neutral-50 border-l-2 border-neutral-200 select-none pointer-events-none">
              <div className="h-5 w-14 rounded bg-neutral-200 opacity-30" />
            </td>
          ),
        },
        {
          label: "Location",
          renderCell: (row: ProcessedRow) => (
            <td key={row.id} className="px-3 py-3 border-r border-neutral-100">
              <p className="text-xs text-neutral-700">{row.city}</p>
              <p className="text-[11px] text-neutral-400 mt-0.5">{WORK_TYPE_LABEL[row.work_type] ?? row.work_type}</p>
            </td>
          ),
          lockedCell: () => (
            <td className="px-3 py-3 bg-neutral-50 border-l-2 border-neutral-200 select-none pointer-events-none">
              <div className="space-y-1.5 opacity-30">
                <div className="h-2.5 w-16 rounded bg-neutral-300" />
                <div className="h-2 w-12 rounded bg-neutral-200" />
              </div>
            </td>
          ),
        },
        {
          label: variant === "home" ? "Type" : "Work type",
          renderCell: (row: ProcessedRow) => (
            <td key={row.id} className="px-3 py-3 border-r border-neutral-100">
              {variant === "home" && row.submission_type ? (
                <span className={`text-xs ${TYPE_STYLES[row.submission_type] ?? "text-neutral-400"}`}>
                  {SUBMISSION_TYPE_LABEL[row.submission_type] ?? row.submission_type}
                </span>
              ) : (
                <p className="text-[11px] text-neutral-500">{WORK_TYPE_LABEL[row.work_type] ?? row.work_type}</p>
              )}
            </td>
          ),
          lockedCell: () => (
            <td className="px-3 py-3 bg-neutral-50 border-l-2 border-neutral-200 select-none pointer-events-none">
              <div className="h-3 w-20 rounded bg-neutral-200 opacity-30" />
            </td>
          ),
        },
        {
          label: "Monthly",
          renderCell: (row: ProcessedRow) => (
            <td key={row.id} className="px-3 py-3 border-r border-neutral-100">
              <p className="text-xs font-semibold text-neutral-900 tabular-nums">
                <span className="text-neutral-400 font-normal mr-0.5">{row.currency}</span>
                {formatSalary(row.salary_amount)}
              </p>
              {row.years_experience != null && (
                <p className="text-[11px] text-neutral-400 mt-0.5">{formatYearsExp(row.years_experience)} exp</p>
              )}
            </td>
          ),
          lockedCell: () => (
            <td className="px-3 py-3 bg-neutral-50 border-l-2 border-neutral-200 select-none pointer-events-none">
              <div className="h-3 w-20 rounded bg-neutral-300 opacity-30" />
            </td>
          ),
        },
      ];

  return (
    <div className="sm:hidden border border-neutral-200 overflow-hidden relative">
      <div className="overflow-x-auto">
        <table className="border-collapse">
          <tbody>
            {/* Header row */}
            <tr className="border-b border-[#c8e83a]/60 bg-[#E4FF70]/80">
              <td className="sticky left-0 z-10 w-16 bg-[#E4FF70]/80 px-3 py-2.5 text-[11px] font-medium text-neutral-500 uppercase tracking-wider border-r border-[#c8e83a]/60">
                Recent
              </td>
              {rows.map((_, i) => (
                <td key={i} className="px-3 py-2.5 min-w-[140px] text-[11px] font-medium text-neutral-400 text-center border-r border-[#c8e83a]/30">
                  #{i + 1}
                </td>
              ))}
              {lockedCount > 0 && (
                <td className="px-4 py-2.5 min-w-[160px] bg-neutral-50 border-l-2 border-neutral-200 align-middle">
                  <div className="flex items-center gap-1.5">
                    <Lock className="w-3 h-3 text-neutral-400 flex-shrink-0" />
                    <span className="text-[11px] font-medium text-neutral-400 whitespace-nowrap">
                      {lockedCount} more locked
                    </span>
                  </div>
                </td>
              )}
            </tr>

            {/* Field rows */}
            {fieldRows.map(({ label, renderCell, lockedCell }, fi) => (
              <tr key={label} className={fi < fieldRows.length - 1 ? "border-b border-neutral-100" : ""}>
                <td className="sticky left-0 z-10 w-16 bg-white px-3 py-3 text-[11px] font-medium text-neutral-500 uppercase tracking-wider border-r border-neutral-100">
                  {label}
                </td>
                {rows.map((row) => renderCell(row))}
                {lockedCount > 0 && lockedCell()}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* Right-edge fade */}
      <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-white to-transparent" />
    </div>
  );
}

// ─── Main export ──────────────────────────────────────────────────────────────

export function SalaryTable({
  rows,
  lockedCount,
  variant = "home",
  showAlerts = false,
  viewAllHref,
}: SalaryTableProps) {
  return (
    <>
      <DesktopTable rows={rows} lockedCount={lockedCount} variant={variant} showAlerts={showAlerts} />

      <MobileTable rows={rows} lockedCount={lockedCount} variant={variant} />

      {/* Mobile: view larger version — only when unlocked and href provided */}
      {lockedCount === 0 && viewAllHref && (
        <div className="sm:hidden mt-2 flex items-center gap-1.5">
          <Maximize2 className="w-3 h-3 text-neutral-300" />
          <Link
            href={viewAllHref}
            target="_blank"
            className="text-xs text-neutral-400 hover:text-neutral-600 transition-colors"
          >
            View larger version
          </Link>
        </div>
      )}

      {/* Mobile: locked CTA banner */}
      {lockedCount > 0 && (
        <div className="sm:hidden mt-3 flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-neutral-200 bg-white">
          <p className="text-xs text-neutral-500 leading-relaxed">
            Submit your salary to unlock{" "}
            <span className="font-semibold text-neutral-900">{lockedCount} more</span> for 1 year.
          </p>
          <Link
            href="/submit"
            className="flex-shrink-0 flex items-center gap-1 px-3 py-1.5 bg-neutral-900 text-white text-xs font-semibold rounded-lg hover:bg-neutral-700 transition-colors whitespace-nowrap"
          >
            Unlock <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      )}
    </>
  );
}
