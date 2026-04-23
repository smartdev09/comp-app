"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Upload, CheckCircle2, Briefcase, TrendingUp, DollarSign, X } from "lucide-react";
import { SiteFooter } from "@/components/site-footer";

const STEPS = ["Type", "Salary slip", "Company & role", "Compensation", "Details"];

const SUBMISSION_TYPES = [
  { id: "new_offer", icon: Briefcase, title: "New Job Offer", description: "Share the package from a new offer you received" },
  { id: "salary_increase", icon: TrendingUp, title: "Salary Increase", description: "Received a raise or promotion at your current company" },
  { id: "current_salary", icon: DollarSign, title: "Current Salary", description: "Share what you're currently earning" },
];

const LEVELS = [
  { id: "junior", label: "Junior", sub: "0–2 yrs" },
  { id: "mid", label: "Mid", sub: "2–5 yrs" },
  { id: "senior", label: "Senior", sub: "5–8 yrs" },
  { id: "staff", label: "Staff", sub: "8+ yrs" },
  { id: "principal", label: "Principal", sub: "10+ yrs" },
];

const WORK_TYPES = ["Remote", "Hybrid", "On-site"];
const HOW_FOUND = ["LinkedIn", "Referral", "Company site", "Recruiter", "Job board", "Other"];
const INC_REASONS = ["Promotion", "Annual review", "Counter offer", "Market adjustment", "Other"];
const EDUCATION = ["High School", "Bachelor's", "Master's", "PhD", "Bootcamp / Self-taught"];

const inputCls = "w-full h-9 px-3 text-sm border border-neutral-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#E4FF70]/60 focus:border-neutral-400 placeholder:text-neutral-300 transition-all";
const labelCls = "text-xs font-medium text-neutral-600";

export default function SubmitPage() {
  const [step, setStep] = useState(0);
  const [submissionType, setSubmissionType] = useState<string | null>(null);
  const [level, setLevel] = useState<string | null>(null);
  const [workType, setWorkType] = useState<string | null>(null);
  const [howFound, setHowFound] = useState<string | null>(null);
  const [incReason, setIncReason] = useState<string | null>(null);
  const [negotiated, setNegotiated] = useState<boolean | null>(null);
  const [fileUploaded, setFileUploaded] = useState(false);
  const [dragging, setDragging] = useState(false);

  const canContinue = step === 0 ? !!submissionType : true;

  const pillActive = "border-neutral-900 bg-neutral-900 text-white";
  const pillIdle = "border-neutral-200 text-neutral-500 hover:border-neutral-400 bg-white";

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900 flex flex-col">

      {/* Header — same max-w-5xl px-6 as site */}
      <header className="bg-white border-b border-neutral-100">
        <div className="mx-auto max-w-5xl px-6 h-14 flex items-center justify-between">
          <Link href="/" className="text-sm font-semibold tracking-tight">SalaryPK</Link>
          <Link href="/" className="flex items-center gap-1.5 text-sm text-neutral-400 hover:text-neutral-700 transition-colors">
            <ArrowLeft className="w-3.5 h-3.5" /> Cancel
          </Link>
        </div>
      </header>

      <div className="mx-auto w-full max-w-5xl px-6 py-10 flex-1">

        {/* Page header — aligned to same container */}
        <div className="mb-8 max-w-2xl">
          <h1 className="text-2xl font-semibold tracking-tight">Submit your salary</h1>
          <p className="text-sm text-neutral-400 mt-1">~3 minutes · Unlocks full access for 12 months</p>
        </div>

        {/* Step indicator */}
        <div className="flex items-end gap-1.5 mb-8 max-w-2xl">
          {STEPS.map((s, i) => (
            <div key={s} className="flex flex-col items-center gap-1.5 flex-1">
              <div
                className={`h-1 w-full rounded-full transition-all duration-300 ${
                  i <= step ? "bg-[#E4FF70]" : "bg-neutral-200"
                }`}
              />
              <span className={`text-[10px] font-medium ${i === step ? "text-neutral-900" : "text-neutral-400"}`}>
                {s}
              </span>
            </div>
          ))}
        </div>

        {/* Card — constrained to 2xl for readability */}
        <div className="max-w-2xl bg-white rounded-xl border border-neutral-200 shadow-sm overflow-hidden">
          <div className="p-6">

            {/* Step 0 */}
            {step === 0 && (
              <div>
                <h2 className="text-base font-medium mb-0.5">What are you submitting?</h2>
                <p className="text-sm text-neutral-400 mb-5">Select the type that best describes your situation.</p>
                <div className="space-y-2.5">
                  {SUBMISSION_TYPES.map((type) => {
                    const Icon = type.icon;
                    const active = submissionType === type.id;
                    return (
                      <button
                        key={type.id}
                        onClick={() => setSubmissionType(type.id)}
                        className={`w-full flex items-center gap-4 p-4 rounded-lg border text-left transition-all ${
                          active ? "border-neutral-900 bg-neutral-50" : "border-neutral-200 hover:border-neutral-300 bg-white"
                        }`}
                      >
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors ${
                          active ? "bg-[#E4FF70]" : "bg-neutral-100"
                        }`}>
                          <Icon className="w-4 h-4 text-neutral-900" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-neutral-900">{type.title}</p>
                          <p className="text-xs text-neutral-400 mt-0.5">{type.description}</p>
                        </div>
                        <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all ${
                          active ? "border-neutral-900 bg-neutral-900" : "border-neutral-300"
                        }`}>
                          {active && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Step 1 */}
            {step === 1 && (
              <div>
                <h2 className="text-base font-medium mb-0.5">Upload your salary slip</h2>
                <p className="text-sm text-neutral-400 mb-5">Used only for verification. Stored securely, never displayed publicly.</p>
                {!fileUploaded ? (
                  <div
                    onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={(e) => { e.preventDefault(); setDragging(false); setFileUploaded(true); }}
                    onClick={() => setFileUploaded(true)}
                    className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all ${
                      dragging ? "border-neutral-400 bg-[#E4FF70]/10" : "border-neutral-200 hover:border-neutral-400 hover:bg-neutral-50/50"
                    }`}
                  >
                    <div className="w-10 h-10 rounded-xl bg-neutral-100 flex items-center justify-center mx-auto mb-3">
                      <Upload className="w-4 h-4 text-neutral-400" />
                    </div>
                    <p className="text-sm font-medium text-neutral-700">Drop your file here</p>
                    <p className="text-xs text-neutral-400 mt-1">or click to browse — PDF, JPG, PNG up to 5MB</p>
                  </div>
                ) : (
                  <div className="flex items-center gap-3 p-4 rounded-xl border border-neutral-200 bg-neutral-50">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-neutral-900">salary_slip.pdf</p>
                      <p className="text-xs text-neutral-400">Uploaded · awaiting admin review</p>
                    </div>
                    <button onClick={() => setFileUploaded(false)} className="text-neutral-400 hover:text-neutral-600 transition-colors">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
                <p className="text-xs text-neutral-400 mt-4 leading-relaxed">
                  Your slip is encrypted at rest and only accessible to our admin team. It is never shown on the platform.
                </p>
              </div>
            )}

            {/* Step 2 */}
            {step === 2 && (
              <div>
                <h2 className="text-base font-medium mb-0.5">Company & role</h2>
                <p className="text-sm text-neutral-400 mb-5">Tell us where you work and what you do.</p>
                <div className="space-y-4">
                  <div className="grid gap-1.5">
                    <label className={labelCls}>Company name</label>
                    <input className={inputCls} placeholder="e.g. Motive, Arbisoft, Systems Ltd…" />
                    <p className="text-[11px] text-neutral-400">Type your company — we&apos;ll match it to our database.</p>
                  </div>
                  <div className="grid gap-1.5">
                    <label className={labelCls}>Job title</label>
                    <input className={inputCls} placeholder="e.g. Senior Software Engineer, Product Manager…" />
                  </div>
                  <div className="grid gap-2">
                    <label className={labelCls}>Level</label>
                    <div className="flex flex-wrap gap-2">
                      {LEVELS.map((l) => (
                        <button
                          key={l.id}
                          onClick={() => setLevel(l.id)}
                          className={`px-3.5 py-2 rounded-lg border text-sm transition-all ${
                            level === l.id ? pillActive : pillIdle
                          }`}
                        >
                          <span className="font-medium">{l.label}</span>
                          <span className={`ml-1.5 text-xs ${level === l.id ? "text-neutral-400" : "text-neutral-400"}`}>{l.sub}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="grid gap-1.5">
                      <label className={labelCls}>City</label>
                      <input className={inputCls} placeholder="Lahore, Karachi…" />
                    </div>
                    <div className="grid gap-1.5">
                      <label className={labelCls}>Work type</label>
                      <div className="flex gap-1.5">
                        {WORK_TYPES.map((w) => (
                          <button
                            key={w}
                            onClick={() => setWorkType(w)}
                            className={`flex-1 h-9 rounded-lg border text-xs font-medium transition-all ${
                              workType === w ? pillActive : pillIdle
                            }`}
                          >
                            {w}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 3 */}
            {step === 3 && (
              <div>
                <h2 className="text-base font-medium mb-0.5">Compensation & background</h2>
                <p className="text-sm text-neutral-400 mb-5">Your salary and professional background.</p>
                <div className="space-y-4">
                  <div className="grid gap-1.5">
                    <label className={labelCls}>Monthly salary</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-neutral-400 font-medium pointer-events-none">PKR</span>
                      <input className={`${inputCls} pl-12 font-mono`} placeholder="450,000" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="grid gap-1.5">
                      <label className={labelCls}>Years of experience</label>
                      <input type="number" className={inputCls} placeholder="4" />
                    </div>
                    <div className="grid gap-1.5">
                      <label className={labelCls}>Education</label>
                      <select className={`${inputCls} text-neutral-700`}>
                        <option value="">Select…</option>
                        {EDUCATION.map((e) => <option key={e}>{e}</option>)}
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 4 */}
            {step === 4 && (
              <div>
                <h2 className="text-base font-medium mb-0.5">
                  {submissionType === "new_offer" ? "Offer details" :
                   submissionType === "salary_increase" ? "Increase details" : "A few more details"}
                </h2>
                <p className="text-sm text-neutral-400 mb-5">Help others understand the full context.</p>
                <div className="space-y-4">
                  {submissionType === "new_offer" && (
                    <>
                      <div className="grid gap-1.5">
                        <label className={labelCls}>Offer date</label>
                        <input type="date" className={`${inputCls} text-neutral-700`} />
                      </div>
                      <div className="grid gap-2">
                        <label className={labelCls}>Did you negotiate?</label>
                        <div className="flex gap-2">
                          {["Yes", "No"].map((v) => (
                            <button key={v} onClick={() => setNegotiated(v === "Yes")}
                              className={`px-5 h-9 rounded-lg border text-sm font-medium transition-all ${negotiated === (v === "Yes") ? pillActive : pillIdle}`}>
                              {v}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="grid gap-2">
                        <label className={labelCls}>How did you find this role?</label>
                        <div className="flex flex-wrap gap-2">
                          {HOW_FOUND.map((h) => (
                            <button key={h} onClick={() => setHowFound(h)}
                              className={`px-3 h-8 rounded-lg border text-xs font-medium transition-all ${howFound === h ? pillActive : pillIdle}`}>
                              {h}
                            </button>
                          ))}
                        </div>
                      </div>
                    </>
                  )}
                  {submissionType === "salary_increase" && (
                    <>
                      <div className="grid gap-1.5">
                        <label className={labelCls}>Previous monthly salary</label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-neutral-400 font-medium pointer-events-none">PKR</span>
                          <input className={`${inputCls} pl-12 font-mono`} placeholder="350,000" />
                        </div>
                      </div>
                      <div className="grid gap-2">
                        <label className={labelCls}>Reason for increase</label>
                        <div className="flex flex-wrap gap-2">
                          {INC_REASONS.map((r) => (
                            <button key={r} onClick={() => setIncReason(r)}
                              className={`px-3 h-8 rounded-lg border text-xs font-medium transition-all ${incReason === r ? pillActive : pillIdle}`}>
                              {r}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="grid gap-1.5">
                          <label className={labelCls}>Years at company</label>
                          <input type="number" className={inputCls} placeholder="2" />
                        </div>
                        <div className="grid gap-1.5">
                          <label className={labelCls}>Next company (optional)</label>
                          <input className={inputCls} placeholder="Leaving for…" />
                        </div>
                      </div>
                    </>
                  )}
                  {submissionType === "current_salary" && (
                    <div className="py-6 text-center space-y-2">
                      <div className="w-10 h-10 rounded-full bg-[#E4FF70] flex items-center justify-center mx-auto">
                        <CheckCircle2 className="w-5 h-5 text-neutral-900" />
                      </div>
                      <p className="text-sm font-medium text-neutral-900">You&apos;re all set</p>
                      <p className="text-xs text-neutral-400">Review your details and hit submit below.</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-neutral-100 bg-neutral-50/50 flex items-center justify-between">
            <button
              onClick={() => setStep(Math.max(0, step - 1))}
              disabled={step === 0}
              className="flex items-center gap-1.5 text-sm text-neutral-400 hover:text-neutral-700 disabled:opacity-30 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back
            </button>
            <span className="text-xs text-neutral-400">{step + 1} / {STEPS.length}</span>
            {step < STEPS.length - 1 ? (
              <button
                onClick={() => setStep(step + 1)}
                disabled={!canContinue}
                className="flex items-center gap-1.5 px-4 py-2 bg-neutral-900 text-white text-sm font-semibold rounded-lg hover:bg-neutral-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Continue <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button className="flex items-center gap-1.5 px-4 py-2 bg-neutral-900 text-white text-sm font-semibold rounded-lg hover:bg-neutral-700 transition-colors">
                Submit <CheckCircle2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        <p className="text-xs text-neutral-400 mt-5 max-w-2xl">
          Reviewed within 24h · You&apos;ll get an email once approved
        </p>
      </div>

      <SiteFooter />
    </div>
  );
}
