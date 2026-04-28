import Image from "next/image";
import {
  type ProcessedRow,
  LEVEL_LABEL,
  WORK_TYPE_LABEL,
  SUBMISSION_TYPE_LABEL,
  TYPE_BADGE,
  formatSalary,
  formatYearsExp,
} from "@/lib/salary-helpers";

export function SalaryCard({ row }: { row: ProcessedRow }) {
  return (
    <div className="rounded-xl bg-white border border-neutral-200 p-4">

      {/* Company + role */}
      <div className="flex items-center gap-3 mb-3">
        <div className="w-10 h-10 rounded-lg bg-neutral-100 flex items-center justify-center text-[11px] font-semibold text-neutral-500 flex-shrink-0 overflow-hidden">
          {row.logoUrl
            ? <Image src={row.logoUrl} alt={row.companyName ?? ""} className="w-full h-full object-contain p-0.5" width={40} height={40} />
            : (row.initials ?? "—")}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-neutral-900 truncate">{row.companyName ?? row.title}</p>
          <p className="text-xs text-neutral-400 truncate mt-0.5">{row.title}</p>
        </div>
      </div>

      {/* All badges — flex wrap */}
      <div className="flex items-center gap-1.5 flex-wrap mb-5">
        <span className="text-xs px-2 py-0.5 rounded-md bg-neutral-100 text-neutral-600 font-medium">
          {LEVEL_LABEL[row.level] ?? row.level}
        </span>
        <span className="text-xs px-2 py-0.5 rounded-md bg-neutral-100 text-neutral-600">
          {row.city}
        </span>
        <span className="text-xs px-2 py-0.5 rounded-md bg-neutral-100 text-neutral-600">
          {WORK_TYPE_LABEL[row.work_type] ?? row.work_type}
        </span>
        {row.submission_type && (
          <span className={`text-[11px] px-2 py-0.5 rounded-md font-medium ${TYPE_BADGE[row.submission_type] ?? "bg-neutral-100 text-neutral-500"}`}>
            {SUBMISSION_TYPE_LABEL[row.submission_type] ?? row.submission_type}
          </span>
        )}
      </div>

      {/* Salary + experience */}
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-lg font-bold text-neutral-900 tabular-nums leading-none">
          <span className="text-sm font-normal text-neutral-400 mr-0.5">{row.currency}</span>
          {formatSalary(row.salary_amount)}
          <span className="text-xs font-normal text-neutral-400 ml-1">/mo</span>
        </p>
        {row.years_experience != null && (
          <p className="text-xs text-neutral-400 tabular-nums">
            {formatYearsExp(row.years_experience)} exp
          </p>
        )}
      </div>
    </div>
  );
}
