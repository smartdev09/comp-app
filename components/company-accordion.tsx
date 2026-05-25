"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronRight, X, ArrowRight, Lock } from "lucide-react";
import { COMPANY_BENEFITS, type BenefitCategory } from "@/lib/benefits";
import { LEVEL_LABEL, WORK_TYPE_LABEL, formatSalary, getInitials } from "@/lib/salary-helpers";

// ─── Types ────────────────────────────────────────────────────────────────────

export type AccordionSubmission = {
  id: string;
  title: string;
  level: string;
  city: string;
  work_type: string;
  salary_amount: number;
  currency: string;
  offer_date?: string | null;
  years_experience?: number | null;
};

export type AccordionCompany = {
  id: string;
  canonical_name: string;
  slug: string;
  logo_r2_key: string | null;
  logoUrl: string | null;
  submissions: AccordionSubmission[];   // max 2 items, always
  totalCount: number;
};

type Props = {
  companies: AccordionCompany[];
  hasAccess: boolean;
};

// ─── Benefits Modal ───────────────────────────────────────────────────────────

function BenefitsModal({
  companyName,
  categories,
  onClose,
}: {
  companyName: string;
  categories: BenefitCategory[];
  onClose: () => void;
}) {
  // Flatten all items across categories into a single list for the table
  const allItems = categories.flatMap((cat) =>
    cat.items.map((item) => ({ ...item, category: cat.name })),
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-[2px] p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[85vh] flex flex-col shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200 flex-shrink-0">
          <h2 className="text-base font-semibold text-neutral-900">
            {companyName} Perks &amp; Benefits
          </h2>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full flex items-center justify-center text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Table */}
        <div className="overflow-y-auto flex-1">
          {/* Column headers */}
          <div className="grid grid-cols-2 px-6 py-2.5 border-b border-neutral-200 bg-white sticky top-0">
            <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wide">Benefit</p>
            <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wide text-right">Description</p>
          </div>

          {allItems.map((item, i) => (
            <div
              key={`${item.category}-${item.label}`}
              className={`grid grid-cols-2 gap-4 px-6 py-3 ${i % 2 === 0 ? "bg-neutral-50" : "bg-white"}`}
            >
              <p className="text-sm text-blue-600 font-medium leading-snug">{item.label}</p>
              <p className="text-sm text-neutral-700 text-right leading-snug">
                {item.description ?? "Offered by employer"}
              </p>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-neutral-200 flex-shrink-0">
          <p className="text-xs text-neutral-400">
            Sourced from official offer letters. May vary by role and joining date.
          </p>
        </div>
      </div>
    </div>
  );
}

// ─── Single company row ───────────────────────────────────────────────────────

function CompanyRow({
  company,
  hasAccess,
  isOpen,
  onToggle,
}: {
  company: AccordionCompany;
  hasAccess: boolean;
  isOpen: boolean;
  onToggle: () => void;
}) {
  const [showBenefits, setShowBenefits] = useState(false);
  const benefits = COMPANY_BENEFITS[company.slug] ?? null;

  // How many locked placeholder rows to show beyond the 2 previews
  const lockedCount = hasAccess ? 0 : Math.max(0, company.totalCount - 2);
  const placeholderRows = Math.min(lockedCount, 3);

  return (
    <div className="border-b border-neutral-100 bg-[#fcfcfa]/30 last:border-0">
      {/* ── Collapsed row ── */}
      <button
        onClick={onToggle}
        className="w-full flex items-center gap-3 px-5 py-4 hover:bg-[#f5f4ed]/70 transition-colors text-left group"
      >
        {/* Chevron — leftmost */}
        <ChevronRight
          className={`w-4 h-4 text-neutral-400 flex-shrink-0 transition-transform duration-200 ${isOpen ? "rotate-90" : ""}`}
        />

        {/* Logo */}
        <div className="w-8 h-8 rounded-lg bg-neutral-100 flex items-center justify-center text-[10px] font-semibold text-neutral-500 flex-shrink-0 overflow-hidden">
          {company.logoUrl ? (
            <Image
              src={company.logoUrl}
              alt={company.canonical_name}
              width={32}
              height={32}
              className="w-full h-full object-contain p-0.5"
            />
          ) : (
            getInitials(company.canonical_name)
          )}
        </div>

        {/* Company name */}
        <span className="flex-1 text-sm font-medium text-neutral-900 truncate group-hover:text-neutral-700">
          {company.canonical_name}
        </span>

        {/* Badges */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {benefits && (
            <span className="text-[10px] font-medium text-neutral-500 bg-[#E4FF70] px-2 py-0.5 rounded-full">
              benefits
            </span>
          )}
          <span className="text-xs font-medium text-neutral-500 bg-neutral-100 px-2.5 py-1 rounded-full tabular-nums">
            {company.totalCount} {company.totalCount === 1 ? "salary" : "salaries"}
          </span>
        </div>
      </button>

      {/* ── Expanded panel ── */}
      {isOpen && (
        <div className="bg-white border-t border-neutral-100">

          {/* Real salary rows (max 2, always fetched) */}
          {company.submissions.map((sub) => {
            const meta: string[] = [];
            if (sub.level) meta.push(LEVEL_LABEL[sub.level] ?? sub.level);
            if (sub.years_experience != null) meta.push(`${sub.years_experience} yr exp`);
            if (sub.city) meta.push(sub.city);
            if (sub.work_type) meta.push(WORK_TYPE_LABEL[sub.work_type] ?? sub.work_type);
            if (sub.offer_date) {
              const d = new Date(sub.offer_date);
              if (!isNaN(d.getTime())) {
                meta.push(d.toLocaleDateString("en-PK", { month: "short", year: "numeric" }));
              }
            }

            return (
              <div
                key={sub.id}
                className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-neutral-100"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-neutral-900 truncate">{sub.title}</p>
                  <p className="text-xs text-neutral-400 mt-0.5 leading-relaxed">
                    {meta.join(" · ")}
                  </p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-sm font-semibold text-neutral-900 tabular-nums">
                    <span className="text-neutral-400 font-normal text-xs mr-0.5">{sub.currency}</span>
                    {formatSalary(sub.salary_amount)}
                  </p>
                </div>
              </div>
            );
          })}

          {/* Locked placeholder rows — no data fetched, purely client-side */}
          {!hasAccess && placeholderRows > 0 && (
            <div className="relative">
              {[...Array(placeholderRows)].map((_, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-neutral-100 select-none pointer-events-none"
                >
                  <div className="min-w-0 flex-1">
                    <div className="h-3 w-36 rounded bg-neutral-200 blur-[2px]" />
                    <div className="h-2.5 w-48 rounded bg-neutral-100 blur-[2px] mt-1.5" />
                  </div>
                  <div className="h-3 w-20 rounded bg-neutral-200 blur-[2px] flex-shrink-0" />
                </div>
              ))}
              {/* Lock overlay */}
              <div className="absolute inset-0 flex items-center justify-center bg-white/60">
                <div className="flex items-center gap-2 text-xs text-neutral-500">
                  <Lock className="w-3.5 h-3.5" />
                  {lockedCount} more {lockedCount === 1 ? "salary" : "salaries"} locked
                </div>
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="px-5 py-3 flex items-center justify-between gap-3 flex-wrap bg-[#E4FF70]">
            <div className="flex items-center gap-2">
              {benefits && (
                <button
                  onClick={() => setShowBenefits(true)}
                  className="text-xs font-medium bg-white text-black border border-neutral-200 px-3 py-1.5 rounded-lg hover:bg-neutral-50 hover:border-neutral-300 transition-colors"
                >
                  View Benefits
                </button>
              )}
              {!hasAccess && (
                <Link
                  href="/submit"
                  className="text-xs font-semibold bg-black px-3 py-1.5 rounded-lg text-[#E4FF70] transition-colors hover:bg-neutral-800"
                >
                  Unlock all salaries
                </Link>
              )}
            </div>
            <Link
              href={`/companies/${company.slug}`}
              className="text-xs font-medium text-black hover:underline transition-colors flex items-center gap-1"
            >
              View all {company.totalCount} {company.totalCount === 1 ? "salary" : "salaries"}
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      )}

      {/* Benefits modal */}
      {showBenefits && benefits && (
        <BenefitsModal
          companyName={company.canonical_name}
          categories={benefits}
          onClose={() => setShowBenefits(false)}
        />
      )}
    </div>
  );
}

// ─── Main export ──────────────────────────────────────────────────────────────

export function CompanyAccordionList({ companies, hasAccess }: Props) {
  // One-at-a-time: track which company id is open
  const [openId, setOpenId] = useState<string | null>(null);

  if (companies.length === 0) {
    return (
      <div className="border border-neutral-200 rounded-xl px-6 py-12 text-center bg-[#fcfcfa]/30">
        <p className="text-sm text-neutral-400">no verified salaries yet.</p>
      </div>
    );
  }

  return (
    <div className="border border-neutral-200 rounded-xl overflow-hidden bg-[#fcfcfa]/30">
      {companies.map((company) => (
        <CompanyRow
          key={company.id}
          company={company}
          hasAccess={hasAccess}
          isOpen={openId === company.id}
          onToggle={() => setOpenId(openId === company.id ? null : company.id)}
        />
      ))}
    </div>
  );
}
