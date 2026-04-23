import Link from "next/link";
import { ArrowRight, CheckCircle2, Lock } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

const VISIBLE_SALARIES = [
  {
    id: 1,
    company: "Motive",
    initials: "M",
    level: "Senior",
    title: "Software Engineer",
    city: "Lahore",
    workType: "Remote",
    salary: "850,000",
    type: "Current Salary",
    daysAgo: 1,
  },
  {
    id: 2,
    company: "Netsol Technologies",
    initials: "NT",
    level: "Principal",
    title: "QA Engineer",
    city: "Lahore",
    workType: "Hybrid",
    salary: "1,174,000",
    type: "New Offer",
    daysAgo: 2,
  },
  {
    id: 3,
    company: "Arbisoft",
    initials: "AR",
    level: "Staff",
    title: "Software Engineer",
    city: "Lahore",
    workType: "Hybrid",
    salary: "475,000",
    type: "Salary Increase",
    daysAgo: 3,
  },
];

const TYPE_STYLES: Record<string, string> = {
  "Current Salary": "text-neutral-400",
  "New Offer": "text-neutral-900 font-semibold",
  "Salary Increase": "text-neutral-900 font-semibold",
};

export default function Home() {
  return (
    <div className="min-h-screen bg-white text-neutral-900 flex flex-col">
      <SiteHeader />

      {/* Hero */}
      <section className="w-full pt-20 pb-16 text-center">
      <div className="mx-auto max-w-5xl px-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-neutral-200 text-xs text-neutral-500 mb-8">
          <span className="w-1.5 h-1.5 rounded-full bg-[#E4FF70]" />
          Pakistan&apos;s verified salary database
        </div>

        <h1 className="text-5xl sm:text-6xl font-bold tracking-tight text-neutral-900 leading-[1.08] mb-5">
          Know what<br />you&apos;re worth.
        </h1>

        <p className="text-lg text-neutral-400 max-w-md mx-auto mb-10 leading-relaxed">
          Real salaries from verified professionals.
          No guessing, no negotiating blind.
        </p>

        <div className="flex items-center justify-center gap-3 mb-14">
          <Link
            href="/submit"
            className="flex items-center gap-2 px-5 py-2.5 bg-neutral-900 text-white text-sm font-semibold rounded-lg hover:bg-neutral-700 transition-colors"
          >
            Submit your salary <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="#leaderboard"
            className="px-5 py-2.5 border border-neutral-200 text-neutral-600 text-sm font-medium rounded-lg hover:bg-neutral-50 transition-colors"
          >
            Browse salaries
          </Link>
        </div>

        {/* Stats */}
        <div className="flex items-center justify-center divide-x divide-neutral-100">
          {[
            { value: "1,240+", label: "submissions" },
            { value: "380+", label: "companies" },
            { value: "< 24h", label: "avg. verification" },
          ].map(({ value, label }) => (
            <div key={label} className="flex items-baseline gap-1.5 px-8 first:pl-0 last:pr-0">
              <span className="text-sm font-semibold text-neutral-900">{value}</span>
              <span className="text-sm text-neutral-400">{label}</span>
            </div>
          ))}
        </div>
        </div>
      </section>

      {/* Leaderboard */}
      <section id="leaderboard" className="mx-auto w-full max-w-5xl px-6 pb-24 flex-1">
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm font-medium text-neutral-900">Recent submissions</p>
          <div className="flex items-center gap-1.5 text-xs text-neutral-400">
            <CheckCircle2 className="w-3.5 h-3.5 text-neutral-400" />
            Admin verified
          </div>
        </div>

        <div className="border border-neutral-200 rounded-xl overflow-hidden">
          {/* Table head */}
          <div className="grid grid-cols-12 gap-4 px-5 py-2.5 border-b border-neutral-100 bg-neutral-50/80">
            {[
              { label: "Company & Role", span: "col-span-4" },
              { label: "Level", span: "col-span-2" },
              { label: "Location", span: "col-span-2" },
              { label: "Type", span: "col-span-2" },
              { label: "Monthly (PKR)", span: "col-span-2 text-right" },
            ].map(({ label, span }) => (
              <div key={label} className={`${span} text-[11px] font-medium text-neutral-400 uppercase tracking-wider`}>
                {label}
              </div>
            ))}
          </div>

          {/* Visible rows */}
          {VISIBLE_SALARIES.map((row, i) => (
            <div
              key={row.id}
              className={`grid grid-cols-12 gap-4 px-5 py-4 items-center hover:bg-neutral-50/60 transition-colors ${
                i < VISIBLE_SALARIES.length - 1 ? "border-b border-neutral-100" : ""
              }`}
            >
              <div className="col-span-4 flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-neutral-100 flex items-center justify-center text-[11px] font-semibold text-neutral-500 flex-shrink-0">
                  {row.initials}
                </div>
                <div>
                  <p className="text-sm font-medium text-neutral-900 leading-none">{row.company}</p>
                  <p className="text-xs text-neutral-400 mt-1">{row.title}</p>
                </div>
              </div>
              <div className="col-span-2">
                <span className="text-xs px-2 py-0.5 rounded-md bg-neutral-100 text-neutral-600 font-medium">
                  {row.level}
                </span>
              </div>
              <div className="col-span-2">
                <p className="text-sm text-neutral-700">{row.city}</p>
                <p className="text-xs text-neutral-400">{row.workType}</p>
              </div>
              <div className="col-span-2">
                <span className={`text-xs ${TYPE_STYLES[row.type]}`}>{row.type}</span>
              </div>
              <div className="col-span-2 text-right">
                <p className="text-sm font-semibold text-neutral-900 tabular-nums">{row.salary}</p>
                <p className="text-xs text-neutral-400 mt-0.5">{row.daysAgo}d ago</p>
              </div>
            </div>
          ))}

          {/* Locked rows */}
          <div className="relative">
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className="grid grid-cols-12 gap-4 px-5 py-5 items-center border-t border-neutral-100 select-none pointer-events-none opacity-40"
              >
                <div className="col-span-4 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-neutral-100" />
                  <div className="space-y-1.5">
                    <div className="h-3 w-28 rounded bg-neutral-200" />
                    <div className="h-2.5 w-20 rounded bg-neutral-100" />
                  </div>
                </div>
                <div className="col-span-2"><div className="h-5 w-14 rounded bg-neutral-100" /></div>
                <div className="col-span-2"><div className="h-3 w-16 rounded bg-neutral-100" /></div>
                <div className="col-span-2"><div className="h-3 w-20 rounded bg-neutral-100" /></div>
                <div className="col-span-2 flex justify-end"><div className="h-3 w-20 rounded bg-neutral-100" /></div>
              </div>
            ))}

            {/* Frosted overlay */}
            <div
              className="absolute inset-0 flex items-center justify-center"
              style={{
                background: "radial-gradient(ellipse 100% 70% at 50% 100%, rgba(228,255,112,1) 0%, rgba(228,255,112,0.4) 45%, rgba(255,255,255,0.15) 70%, transparent 100%)",
              }}
            >
              <div className="flex flex-col items-center gap-4 text-center px-6 py-5 rounded-xl bg-white border border-neutral-200 shadow-sm max-w-xs">
                <div className="w-9 h-9 rounded-xl bg-neutral-100 flex items-center justify-center">
                  <Lock className="w-4 h-4 text-neutral-600" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-neutral-900">61 salaries locked</p>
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
        </div>

        <p className="text-center text-xs text-neutral-400 mt-5">
          All submissions are reviewed before publishing · Your salary slip is stored securely and never displayed
        </p>
      </section>

      <SiteFooter />
    </div>
  );
}
