"use client";

import { useState, useEffect } from "react";
import { X, ExternalLink, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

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
};

const FIELD_LABELS: Record<string, string> = {
  work_type: "Work type",
  submission_type: "Type",
  years_experience: "Years exp.",
  how_found: "How found",
  offer_date: "Offer date",
};

function fmt(key: string, val: unknown): string {
  if (val === null || val === undefined) return "—";
  if (key === "work_type") return (val as string).replace("_", "-");
  if (key === "submission_type") return (val as string).replace(/_/g, " ");
  if (key === "negotiated") return val ? "Yes" : "No";
  if (key === "salary_amount") return (val as number).toLocaleString();
  return String(val);
}

export function SubmissionDrawer({ submission, onClose }: { submission: Submission; onClose: () => void }) {
  const router = useRouter();

  useEffect(() => {
    fetch(`/api/admin/submissions/${submission.id}/user`)
      .then((r) => r.json())
      .then(({ email }) => setUserEmail(email ?? null))
      .catch(() => {});
  }, [submission.id]);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [loadingSlip, setLoadingSlip] = useState(false);
  const [approving, setApproving] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const [showRejectInput, setShowRejectInput] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function viewSlip() {
    setLoadingSlip(true);
    const res = await fetch(`/api/admin/submissions/${submission.id}/slip`);
    const { url } = await res.json();
    setLoadingSlip(false);
    window.open(url, "_blank");
  }

  async function approve() {
    setApproving(true);
    setError(null);
    const res = await fetch(`/api/admin/submissions/${submission.id}/approve`, { method: "POST" });
    if (!res.ok) {
      const { error: msg } = await res.json();
      setError(msg);
    } else {
      onClose();
      router.refresh();
    }
    setApproving(false);
  }

  async function reject() {
    if (!rejectReason.trim()) return;
    setRejecting(true);
    setError(null);
    const res = await fetch(`/api/admin/submissions/${submission.id}/reject`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason: rejectReason.trim() }),
    });
    if (!res.ok) {
      const { error: msg } = await res.json();
      setError(msg);
    } else {
      onClose();
      router.refresh();
    }
    setRejecting(false);
  }

  const fields: [string, unknown][] = [
    ["Company", submission.company_raw],
    ["Title", submission.title],
    ["Level", submission.level],
    ["City", submission.city],
    ["work_type", submission.work_type],
    ["submission_type", submission.submission_type],
    ["Salary", `${submission.currency} ${fmt("salary_amount", submission.salary_amount)}`],
    ["years_experience", submission.years_experience],
    ["Education", submission.education],
    ["offer_date", submission.offer_date],
    ["negotiated", submission.negotiated],
    ["how_found", submission.how_found],
  ];

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="flex-1 bg-black/30" onClick={onClose} />
      <div className="w-[480px] bg-white border-l border-neutral-200 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-neutral-100 flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-neutral-900">{submission.company_raw}</p>
            <p className="text-xs text-neutral-400 mt-0.5">{submission.title}</p>
            {userEmail && <p className="text-xs text-neutral-400 mt-0.5">{userEmail}</p>}
          </div>
          <button onClick={onClose} className="text-neutral-400 hover:text-neutral-700 transition-colors mt-0.5">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Fields */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
            {fields.map(([key, val]) => (
              <div key={key}>
                <dt className="text-[11px] font-medium text-neutral-400 uppercase tracking-wider">
                  {FIELD_LABELS[key] ?? key.charAt(0).toUpperCase() + key.slice(1)}
                </dt>
                <dd className="text-sm text-neutral-900 mt-0.5">{fmt(key, val)}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-6">
            <button
              onClick={viewSlip}
              disabled={loadingSlip}
              className="flex items-center gap-1.5 text-sm text-neutral-600 hover:text-neutral-900 transition-colors disabled:opacity-50"
            >
              {loadingSlip ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ExternalLink className="w-3.5 h-3.5" />}
              View salary slip
            </button>
          </div>

          {error && <p className="mt-4 text-xs text-red-500">{error}</p>}
        </div>

        {/* Actions */}
        {submission.status === "pending" && (
          <div className="px-6 py-4 border-t border-neutral-100 space-y-3">
            {showRejectInput ? (
              <div className="space-y-2">
                <textarea
                  className="w-full h-20 px-3 py-2 text-sm border border-neutral-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-red-200 focus:border-red-400 placeholder:text-neutral-300"
                  placeholder="Reason for rejection…"
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                />
                <div className="flex gap-2">
                  <button
                    onClick={reject}
                    disabled={!rejectReason.trim() || rejecting}
                    className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2 bg-red-600 text-white text-sm font-semibold rounded-lg hover:bg-red-700 disabled:opacity-40 transition-colors"
                  >
                    {rejecting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <XCircle className="w-3.5 h-3.5" />}
                    Confirm reject
                  </button>
                  <button
                    onClick={() => setShowRejectInput(false)}
                    className="px-4 py-2 text-sm text-neutral-500 hover:text-neutral-900 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={approve}
                  disabled={approving}
                  className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2 bg-emerald-600 text-white text-sm font-semibold rounded-lg hover:bg-emerald-700 disabled:opacity-40 transition-colors"
                >
                  {approving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                  Approve
                </button>
                <button
                  onClick={() => setShowRejectInput(true)}
                  className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2 bg-red-50 text-red-700 text-sm font-semibold rounded-lg hover:bg-red-100 transition-colors border border-red-200"
                >
                  <XCircle className="w-3.5 h-3.5" /> Reject
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
