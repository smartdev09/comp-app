"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import type { BenefitCategory } from "@/lib/benefits";

type Tab = "salaries" | "benefits";

type Props = {
  hasBenefits: boolean;
  benefitCategories: BenefitCategory[];
  companyName: string;
  salariesSlot: React.ReactNode;
};

export function CompanyTabs({
  hasBenefits,
  benefitCategories,
  companyName,
  salariesSlot,
}: Props) {
  const [tab, setTab] = useState<Tab>("salaries");

  return (
    <>
      {/* Tab bar */}
      <div className="mx-auto w-full max-w-5xl px-6 mb-6">
        <div className="flex gap-1 border-b border-neutral-200">
          <button
            onClick={() => setTab("salaries")}
            className={`px-4 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px ${
              tab === "salaries"
                ? "border-neutral-900 text-neutral-900"
                : "border-transparent text-neutral-400 hover:text-neutral-700"
            }`}
          >
            Salaries
          </button>
          {hasBenefits && (
            <button
              onClick={() => setTab("benefits")}
              className={`px-4 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px ${
                tab === "benefits"
                  ? "border-neutral-900 text-neutral-900"
                  : "border-transparent text-neutral-400 hover:text-neutral-700"
              }`}
            >
              Benefits
            </button>
          )}
        </div>
      </div>

      {/* Salaries tab */}
      <div className={tab === "salaries" ? "block" : "hidden" + " bg-[#fcfcfa]/30"}>
        {salariesSlot}
      </div>

      {/* Benefits tab */}
      {hasBenefits && tab === "benefits" && (
        <section className="mx-auto w-full max-w-5xl px-6 pb-16">
          <p className="text-sm text-neutral-400 mb-8">
            Benefits sourced from official offer letters at {companyName}. May vary by role and joining date.
          </p>
          <div className="space-y-10">
            {benefitCategories.map((cat) => (
              <div key={cat.name}>
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-lg leading-none">{cat.icon}</span>
                  <h2 className="text-sm font-semibold text-neutral-900">{cat.name}</h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
                  {cat.items.map((item) => (
                    <div key={item.label} className="flex items-start gap-2.5">
                      <Check className="w-3.5 h-3.5 text-neutral-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-neutral-900 leading-snug">
                          {item.label}
                        </p>
                        {item.description && (
                          <p className="text-xs text-neutral-400 mt-0.5 leading-relaxed">
                            {item.description}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
