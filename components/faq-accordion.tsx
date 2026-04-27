"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { SITE_NAME } from "@/lib/brand";

export interface FaqItem {
  question: string;
  answer: string;
}

interface FaqAccordionProps {
  faqs: FaqItem[];
  entityName: string;
  totalCount?: number;
}

export function FaqAccordion({ faqs, entityName, totalCount }: FaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="w-full bg-neutral-50 border-y border-neutral-100 py-12">
      <div className="mx-auto max-w-5xl px-6">
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-neutral-900">
            Frequently asked questions about {entityName}
          </h2>
          {totalCount != null && (
            <p className="text-sm text-neutral-400 mt-1.5">
              Answers derived from {totalCount} verified {totalCount === 1 ? "submission" : "submissions"} on {SITE_NAME}
            </p>
          )}
        </div>
        <div className="divide-y divide-neutral-200">
          {faqs.map((faq, i) => {
            const isOpen = openIndex === i;
            return (
              <div key={i}>
                <button
                  onClick={() => setOpenIndex(isOpen ? null : i)}
                  className="w-full flex items-start justify-between gap-4 py-5 text-left group"
                  aria-expanded={isOpen}
                >
                  <span className="text-base font-semibold text-neutral-900 leading-snug group-hover:text-neutral-700 transition-colors">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-neutral-400 flex-shrink-0 mt-0.5 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                  />
                </button>
                {isOpen && (
                  <div className="pb-5 -mt-1">
                    <p className="text-sm text-neutral-600 leading-relaxed">{faq.answer}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
