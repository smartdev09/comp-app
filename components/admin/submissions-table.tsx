"use client";

import { useState } from "react";
import { SubmissionDrawer } from "./submission-drawer";

type Submission = {
  id: string;
  status: string;
  company_raw: string;
  title: string;
  level: string;
  city: string;
  work_type: string;
  submission_type: string;
  salary_amount: number;
  currency: string;
  years_experience: number | null;
  education: string | null;
  offer_date: string | null;
  negotiated: boolean | null;
  how_found: string | null;
  rejection_reason: string | null;
  created_at: string;
  user_id: string;
};

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-yellow-50 text-yellow-700 border-yellow-200",
  approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
  rejected: "bg-red-50 text-red-700 border-red-200",
};

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const h = Math.floor(diff / 3_600_000);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

export function SubmissionsTable({ submissions }: { submissions: Submission[] }) {
  const [selected, setSelected] = useState<Submission | null>(null);

  if (submissions.length === 0) {
    return <p className="text-sm text-neutral-400 py-8 text-center">No submissions found.</p>;
  }

  return (
    <>
      <div className="border border-neutral-200 rounded-xl overflow-hidden bg-white">
        <div className="grid grid-cols-12 gap-4 px-5 py-2.5 border-b border-neutral-100 bg-neutral-50/80 text-[11px] font-medium text-neutral-400 uppercase tracking-wider">
          <div className="col-span-3">Company & Role</div>
          <div className="col-span-2">ID</div>
          <div className="col-span-2">Location</div>
          <div className="col-span-2">Salary</div>
          <div className="col-span-2">Status</div>
          <div className="col-span-1 text-right">Time</div>
        </div>

        {submissions.map((s) => (
          <div
            key={s.id}
            onClick={() => setSelected(s)}
            className="grid grid-cols-12 gap-4 px-5 py-3.5 items-center border-b border-neutral-100 last:border-0 hover:bg-neutral-50/60 cursor-pointer transition-colors"
          >
            <div className="col-span-3">
              <p className="text-sm font-medium text-neutral-900 truncate">{s.company_raw}</p>
              <p className="text-xs text-neutral-400 truncate">{s.title}</p>
            </div>
            <div className="col-span-2">
              <p className="text-xs text-neutral-400 font-mono truncate">{s.user_id.slice(0, 8)}…</p>
            </div>
            <div className="col-span-2">
              <p className="text-sm text-neutral-700">{s.city}</p>
              <p className="text-xs text-neutral-400">{s.work_type.replace("_", "-")}</p>
            </div>
            <div className="col-span-2">
              <p className="text-sm font-semibold tabular-nums">{s.salary_amount.toLocaleString()}</p>
              <p className="text-xs text-neutral-400">{s.currency}</p>
            </div>
            <div className="col-span-2">
              <span className={`text-xs px-2 py-0.5 rounded-md border font-medium capitalize ${STATUS_STYLES[s.status]}`}>
                {s.status}
              </span>
            </div>
            <div className="col-span-1 text-right text-xs text-neutral-400">{timeAgo(s.created_at)}</div>
          </div>
        ))}
      </div>

      {selected && <SubmissionDrawer submission={selected} onClose={() => setSelected(null)} />}
    </>
  );
}
