"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnonymityModal } from "@/components/anonymity-modal";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Upload, CheckCircle2, Briefcase, TrendingUp, DollarSign, X, Loader2, ShieldCheck, AlertTriangle } from "lucide-react";
import { SiteFooter } from "@/components/site-footer";
import { SlipRedactor } from "@/components/slip-redactor";
import { createClient } from "@/lib/supabase/client";
import { trackEvent } from "@/lib/analytics";
import { SITE_NAME } from "@/lib/brand";

const STEPS = ["type", "salary slip", "company & role", "compensation", "details"];

const SUBMISSION_TYPES = [
  { id: "new_offer", icon: Briefcase, title: "new job offer", description: "share the package from a new offer you received" },
  { id: "salary_increase", icon: TrendingUp, title: "salary increase", description: "received a raise or promotion at your current company" },
  { id: "current_salary", icon: DollarSign, title: "current salary", description: "share what you're currently earning" },
];

const LEVELS = [
  { id: "junior", label: "junior", sub: "0–2 yrs" },
  { id: "mid", label: "mid", sub: "2–5 yrs" },
  { id: "senior", label: "senior", sub: "5–8 yrs" },
  { id: "staff", label: "staff", sub: "8+ yrs" },
  { id: "principal", label: "principal", sub: "10+ yrs" },
];

const CURRENCIES = ["PKR", "USD", "EUR"] as const;
const WORK_TYPES = ["remote", "hybrid", "on-site"];
const HOW_FOUND = ["linkedin", "referral", "company site", "recruiter", "job board", "other"];
const INC_REASONS = ["promotion", "annual review", "counter offer", "market adjustment", "other"];
const EDUCATION = ["high school", "bachelor's", "master's", "phd", "bootcamp / self-taught"];

const inputCls = "w-full h-9 px-3 text-sm border border-neutral-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#E4FF70]/60 focus:border-neutral-400 placeholder:text-neutral-300 transition-all";
const labelCls = "text-xs font-medium text-neutral-600";

function workTypeToEnum(w: string): "remote" | "hybrid" | "on_site" {
  if (w === "remote") return "remote";
  if (w === "hybrid") return "hybrid";
  return "on_site";
}

export default function SubmitPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Step 0
  const [submissionType, setSubmissionType] = useState<string | null>(null);

  // Step 1 — file upload
  const [file, setFile] = useState<File | null>(null);
  const [originalFile, setOriginalFile] = useState<File | null>(null); // never replaced with redacted output
  const [slipR2Key, setSlipR2Key] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [pendingFile, setPendingFile] = useState<File | null>(null); // file awaiting redaction
  const [redacted, setRedacted] = useState<boolean | null>(null); // null = not yet decided

  // Step 2
  const [companyName, setCompanyName] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [level, setLevel] = useState<string | null>(null);
  const [city, setCity] = useState("");
  const [workType, setWorkType] = useState<string | null>(null);

  // Step 3
  const [salary, setSalary] = useState("");
  const [currency, setCurrency] = useState<"PKR" | "USD" | "EUR">("PKR");
  const [yearsExp, setYearsExp] = useState("");
  const [education, setEducation] = useState("");

  // Step 4
  const [offerDate, setOfferDate] = useState("");
  const [negotiated, setNegotiated] = useState<boolean | null>(null);
  const [howFound, setHowFound] = useState<string | null>(null);
  const [prevSalary, setPrevSalary] = useState("");
  const [incReason, setIncReason] = useState<string | null>(null);
  const [yearsAtCompany, setYearsAtCompany] = useState("");

  // Success screen
  const [subscribeEmail, setSubscribeEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [subscribing, setSubscribing] = useState(false);

  const fileUploaded = !!slipR2Key || !!file;

  const canContinue = (() => {
    if (step === 0) return !!submissionType;
    if (step === 1) return fileUploaded;
    if (step === 2) return !!companyName.trim() && !!jobTitle.trim() && !!level && !!city.trim() && !!workType;
    if (step === 3) return !!salary.trim() && !!yearsExp && !!education;
    return true;
  })();

  const pillActive = "border-neutral-900 bg-neutral-900 text-white";
  const pillIdle = "border-neutral-200 text-neutral-500 hover:border-neutral-400 bg-white";

  function handleFile(f: File) {
    // Open redaction editor instead of directly setting file
    setOriginalFile(f);
    setPendingFile(f);
    setFile(null);
    setSlipR2Key(null);
    setRedacted(null);
  }

  function handleRedactionDone(redactedFile: File) {
    setFile(redactedFile);
    setRedacted(true);
    setPendingFile(null);
  }

  function handleRedactionSkip() {
    setFile(pendingFile);
    setRedacted(false);
    setPendingFile(null);
  }

  function handleRedactionClose() {
    setPendingFile(null);
  }

  async function uploadSlip(): Promise<string | null> {
    if (!file) return slipR2Key;
    setUploading(true);
    setError(null);
    try {
      const ext = file.name.split(".").pop()?.toLowerCase() ?? "pdf";
      const res = await fetch("/api/upload/slip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ext }),
      });
        if (!res.ok) throw new Error("failed to get upload url");
      const { url, key } = await res.json();

      await fetch(url, {
        method: "PUT",
        body: file,
        headers: { "Content-Type": file.type },
      });

      setSlipR2Key(key);
      return key;
    } catch {
      setError("upload failed. please try again.");
      return null;
    } finally {
      setUploading(false);
    }
  }

  async function handleContinue() {
    setError(null);
    if (step === 1) {
      const key = await uploadSlip();
      if (!key) return;
    }
    const nextStep = step + 1;
    trackEvent("form_step_complete", {
      step: step,
      step_name: STEPS[step],
      next_step: nextStep,
    });
    setStep(nextStep);
  }

  async function handleSubmit() {
    if (!slipR2Key) return;
    setSubmitting(true);
    setError(null);

    trackEvent("form_submit_click", {
      submission_type: submissionType ?? "unknown",
    });

    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (user) setSubscribeEmail(user.email ?? "");

    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          submission_type: submissionType,
          company_raw: companyName.trim(),
          role_raw: jobTitle.trim(),
          title: jobTitle.trim(),
          level,
          city: city.trim(),
          work_type: workTypeToEnum(workType!),
          salary_amount: parseFloat(salary.replace(/,/g, "")),
          currency,
          years_experience: yearsExp ? parseFloat(yearsExp) : null,
          education: education || null,
          slip_r2_key: slipR2Key,
          offer_date: offerDate || null,
          negotiated: negotiated ?? null,
          how_found: howFound ?? null,
        }),
      });

      if (!res.ok) {
        const { error: msg } = await res.json();
        throw new Error(msg ?? "submission failed");
      }

      trackEvent("form_submitted", {
        submission_type: submissionType ?? "unknown",
        currency,
      });
      setSubmitted(true);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSubscribe() {
    if (!subscribeEmail) return;
    setSubscribing(true);
    await fetch("/api/subscriptions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: subscribeEmail }),
    });
    setSubscribed(true);
    setSubscribing(false);
  }

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900 flex flex-col">
      <header className="bg-white border-b border-neutral-100">
        <div className="mx-auto max-w-5xl px-6 h-14 flex items-center justify-between">
          <Link href="/" className="text-sm font-semibold tracking-tight">{SITE_NAME}</Link>
          <Link href="/" className="flex items-center gap-1.5 text-sm text-neutral-400 hover:text-neutral-700 transition-colors">
            <ArrowLeft className="w-3.5 h-3.5" /> cancel
          </Link>
        </div>
      </header>

      <div className="mx-auto w-full max-w-5xl px-6 py-10 flex-1">
        {!submitted ? (
          <>
            <div className="mb-8 max-w-2xl">
              <h1 className="text-2xl font-semibold tracking-tight">submit your salary</h1>
              <p className="text-sm text-neutral-400 mt-1">~3 minutes · unlocks full access for 12 months</p>
              <AnonymityModal />
            </div>

            <div className="flex items-end gap-1.5 mb-8 max-w-2xl">
              {STEPS.map((s, i) => (
                <div key={s} className="flex flex-col items-center gap-1.5 flex-1">
                  <div className={`h-1 w-full rounded-full transition-all duration-300 ${i <= step ? "bg-[#E4FF70]" : "bg-neutral-200"}`} />
                  <span className={`text-[10px] font-medium ${i === step ? "text-neutral-900" : "text-neutral-400"}`}>{s}</span>
                </div>
              ))}
            </div>

            <div className="max-w-2xl bg-white rounded-xl border border-neutral-200 shadow-sm overflow-hidden">
              <div className="p-6">

                {/* Step 0 */}
                {step === 0 && (
                  <div>
                    <h2 className="text-base font-medium mb-0.5">what are you submitting?</h2>
                    <p className="text-sm text-neutral-400 mb-5">select the type that best describes your situation.</p>
                    <div className="space-y-2.5">
                      {SUBMISSION_TYPES.map((type) => {
                        const Icon = type.icon;
                        const active = submissionType === type.id;
                        return (
                          <button
                            key={type.id}
                            onClick={() => setSubmissionType(type.id)}
                            className={`w-full flex items-center gap-4 p-4 rounded-lg border text-left transition-all ${active ? "border-neutral-900 bg-neutral-50" : "border-neutral-200 hover:border-neutral-300 bg-white"}`}
                          >
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors ${active ? "bg-[#E4FF70]" : "bg-neutral-100"}`}>
                              <Icon className="w-4 h-4 text-neutral-900" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-neutral-900">{type.title}</p>
                              <p className="text-xs text-neutral-400 mt-0.5">{type.description}</p>
                            </div>
                            <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all ${active ? "border-neutral-900 bg-neutral-900" : "border-neutral-300"}`}>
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
                    <h2 className="text-base font-medium mb-0.5">upload your document</h2>
                    <p className="text-sm text-neutral-400 mb-4">used only for verification. stored securely, never displayed publicly.</p>
                    <div className="flex flex-wrap gap-2 mb-5">
                      {["salary slip", "offer letter", "promotion letter"].map((label) => (
                        <span key={label} className="inline-flex items-center gap-1 text-xs font-medium bg-neutral-100 text-neutral-600 rounded-full px-2.5 py-1">
                          <CheckCircle2 className="w-3 h-3 text-emerald-400" />{label}
                        </span>
                      ))}
                    </div>
                    {!file ? (
                      <div
                        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                        onDragLeave={() => setDragging(false)}
                        onDrop={(e) => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files[0]; if (f) handleFile(f); }}
                        onClick={() => document.getElementById("slip-input")?.click()}
                        className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all ${dragging ? "border-neutral-400 bg-[#E4FF70]/10" : "border-neutral-200 hover:border-neutral-400 hover:bg-neutral-50/50"}`}
                      >
                        <input id="slip-input" type="file" accept=".pdf,.jpg,.jpeg,.png" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />
                        <div className="w-10 h-10 rounded-xl bg-neutral-100 flex items-center justify-center mx-auto mb-3">
                          <Upload className="w-4 h-4 text-neutral-400" />
                        </div>
                        <p className="text-sm font-medium text-neutral-700">drop your file here</p>
                        <p className="text-xs text-neutral-400 mt-1">or click to browse — pdf, jpg, png up to 5mb</p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <div className="flex items-center gap-3 p-4 rounded-xl border border-neutral-200 bg-neutral-50">
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-neutral-900 truncate">{file.name}</p>
                            <p className="text-xs text-neutral-400">{slipR2Key ? "uploaded · awaiting admin review" : "ready to upload"}</p>
                          </div>
                          {redacted === true && (
                            <span className="flex items-center gap-1 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-2 py-0.5 flex-shrink-0">
                              <ShieldCheck className="w-3 h-3" /> redacted
                            </span>
                          )}
                          {redacted === false && (
                            <span className="flex items-center gap-1 text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200 rounded-full px-2 py-0.5 flex-shrink-0">
                              <AlertTriangle className="w-3 h-3" /> no redaction
                            </span>
                          )}
                          <button onClick={() => { setFile(null); setOriginalFile(null); setSlipR2Key(null); setRedacted(null); }} className="text-neutral-400 hover:text-neutral-600 transition-colors">
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                        <button
                          onClick={() => setPendingFile(originalFile)}
                          className="w-full text-xs text-neutral-500 hover:text-neutral-800 transition-colors py-1"
                        >
                          re-open redaction editor
                        </button>
                      </div>
                    )}

                    {/* Redactor modal */}
                    {pendingFile && (
                      <SlipRedactor
                        file={pendingFile}
                        onDone={handleRedactionDone}
                        onSkip={handleRedactionSkip}
                        onClose={handleRedactionClose}
                      />
                    )}
  
                  </div>
                )}

                {/* Step 2 */}
                {step === 2 && (
                  <div>
                    <h2 className="text-base font-medium mb-0.5">company & role</h2>
                    <p className="text-sm text-neutral-400 mb-5">tell us where you work and what you do.</p>
                    <div className="space-y-4">
                      <div className="grid gap-1.5">
                        <label className={labelCls}>company name</label>
                        <input className={inputCls} placeholder="e.g. motive, arbisoft, systems ltd…" value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
                      </div>
                      <div className="grid gap-1.5">
                        <label className={labelCls}>job title</label>
                        <input className={inputCls} placeholder="e.g. senior software engineer, product manager…" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} />
                      </div>
                      <div className="grid gap-2">
                        <label className={labelCls}>level</label>
                        <div className="flex flex-wrap gap-2">
                          {LEVELS.map((l) => (
                            <button key={l.id} onClick={() => setLevel(l.id)} className={`px-3.5 py-2 rounded-lg border text-sm transition-all ${level === l.id ? pillActive : pillIdle}`}>
                              <span className="font-medium">{l.label}</span>
                              <span className="ml-1.5 text-xs text-neutral-400">{l.sub}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="grid gap-1.5">
                          <label className={labelCls}>city</label>
                          <input className={inputCls} placeholder="lahore, karachi…" value={city} onChange={(e) => setCity(e.target.value)} />
                        </div>
                        <div className="grid gap-1.5">
                          <label className={labelCls}>work type</label>
                          <div className="flex gap-1.5">
                            {WORK_TYPES.map((w) => (
                              <button key={w} onClick={() => setWorkType(w)} className={`flex-1 h-9 rounded-lg border text-xs font-medium transition-all ${workType === w ? pillActive : pillIdle}`}>{w}</button>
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
                    <h2 className="text-base font-medium mb-0.5">compensation & background</h2>
                    <p className="text-sm text-neutral-400 mb-5">your salary and professional background.</p>
                    <div className="space-y-4">
                      <div className="grid gap-1.5">
                        <label className={labelCls}>currency</label>
                        <div className="flex gap-2">
                          {CURRENCIES.map((c) => (
                            <button key={c} onClick={() => setCurrency(c)} className={`px-4 h-9 rounded-lg border text-sm font-medium transition-all ${currency === c ? pillActive : pillIdle}`}>{c}</button>
                          ))}
                        </div>
                      </div>
                      <div className="grid gap-1.5">
                        <label className={labelCls}>monthly salary</label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-neutral-400 font-medium pointer-events-none">{currency}</span>
                          <input className={`${inputCls} pl-14 font-mono`} placeholder="450,000" inputMode="numeric" value={salary} onChange={(e) => setSalary(e.target.value)} />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="grid gap-1.5">
                          <label className={labelCls}>years of experience</label>
                          <input type="number" min="0" max="50" className={inputCls} placeholder="4" value={yearsExp} onChange={(e) => setYearsExp(e.target.value)} />
                        </div>
                        <div className="grid gap-1.5">
                          <label className={labelCls}>education</label>
                          <select className={`${inputCls} text-neutral-700`} value={education} onChange={(e) => setEducation(e.target.value)}>
                            <option value="">select…</option>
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
                      {submissionType === "new_offer" ? "offer details" : submissionType === "salary_increase" ? "increase details" : "a few more details"}
                    </h2>
                    <p className="text-sm text-neutral-400 mb-5">help others understand the full context.</p>
                    <div className="space-y-4">
                      {submissionType === "new_offer" && (
                        <>
                          <div className="grid gap-1.5">
                            <label className={labelCls}>offer date</label>
                            <input type="date" className={`${inputCls} text-neutral-700`} value={offerDate} onChange={(e) => setOfferDate(e.target.value)} />
                          </div>
                          <div className="grid gap-2">
                            <label className={labelCls}>did you negotiate?</label>
                            <div className="flex gap-2">
                              {["yes", "no"].map((v) => (
                                <button key={v} onClick={() => setNegotiated(v === "yes")} className={`px-5 h-9 rounded-lg border text-sm font-medium transition-all ${negotiated === (v === "yes") ? pillActive : pillIdle}`}>{v}</button>
                              ))}
                            </div>
                          </div>
                          <div className="grid gap-2">
                            <label className={labelCls}>how did you find this role?</label>
                            <div className="flex flex-wrap gap-2">
                              {HOW_FOUND.map((h) => (
                                <button key={h} onClick={() => setHowFound(h)} className={`px-3 h-8 rounded-lg border text-xs font-medium transition-all ${howFound === h ? pillActive : pillIdle}`}>{h}</button>
                              ))}
                            </div>
                          </div>
                        </>
                      )}
                      {submissionType === "salary_increase" && (
                        <>
                          <div className="grid gap-1.5">
                            <label className={labelCls}>previous monthly salary</label>
                            <div className="relative">
                              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-neutral-400 font-medium pointer-events-none">{currency}</span>
                              <input className={`${inputCls} pl-14 font-mono`} placeholder="350,000" inputMode="numeric" value={prevSalary} onChange={(e) => setPrevSalary(e.target.value)} />
                            </div>
                          </div>
                          <div className="grid gap-2">
                            <label className={labelCls}>reason for increase</label>
                            <div className="flex flex-wrap gap-2">
                              {INC_REASONS.map((r) => (
                                <button key={r} onClick={() => setIncReason(r)} className={`px-3 h-8 rounded-lg border text-xs font-medium transition-all ${incReason === r ? pillActive : pillIdle}`}>{r}</button>
                              ))}
                            </div>
                          </div>
                          <div className="grid gap-1.5">
                            <label className={labelCls}>years at company</label>
                            <input type="number" min="0" max="50" className={inputCls} placeholder="2" value={yearsAtCompany} onChange={(e) => setYearsAtCompany(e.target.value)} />
                          </div>
                        </>
                      )}
                      {submissionType === "current_salary" && (
                        <div className="py-6 text-center space-y-2">
                          <div className="w-10 h-10 rounded-full bg-[#E4FF70] flex items-center justify-center mx-auto">
                            <CheckCircle2 className="w-5 h-5 text-neutral-900" />
                          </div>
                          <p className="text-sm font-medium text-neutral-900">you&apos;re all set</p>
                          <p className="text-xs text-neutral-400">review your details and hit submit below.</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {error && (
                  <p className="mt-4 text-xs text-red-500">{error}</p>
                )}
              </div>

              <div className="px-6 py-4 border-t border-neutral-100 bg-neutral-50/50 flex items-center justify-between">
                <button
                  onClick={() => setStep(Math.max(0, step - 1))}
                  disabled={step === 0 || uploading || submitting}
                  className="flex items-center gap-1.5 text-sm text-neutral-400 hover:text-neutral-700 disabled:opacity-30 transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> back
                </button>
                <span className="text-xs text-neutral-400">{step + 1} / {STEPS.length}</span>
                {step < STEPS.length - 1 ? (
                  <button
                    onClick={handleContinue}
                    disabled={!canContinue || uploading}
                    className="flex items-center gap-1.5 px-4 py-2 bg-neutral-900 text-white text-sm font-semibold rounded-lg hover:bg-neutral-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    {uploading ? <><Loader2 className="w-3.5 h-3.5 animate-spin" /> uploading…</> : <>continue <ArrowRight className="w-3.5 h-3.5" /></>}
                  </button>
                ) : (
                  <button
                    onClick={handleSubmit}
                    disabled={submitting}
                    className="flex items-center gap-1.5 px-4 py-2 bg-neutral-900 text-white text-sm font-semibold rounded-lg hover:bg-neutral-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    {submitting ? <><Loader2 className="w-3.5 h-3.5 animate-spin" /> submitting…</> : <>submit <CheckCircle2 className="w-3.5 h-3.5" /></>}
                  </button>
                )}
              </div>
            </div>

            <p className="text-xs text-neutral-400 mt-5 max-w-2xl">
              reviewed within 24h · you&apos;ll get an email once approved
            </p>
          </>
        ) : (
          /* Success screen */
          <div className="max-w-2xl mx-auto pt-8">
            <div className="bg-white rounded-xl border border-neutral-200 shadow-sm p-8 text-center">
              <div className="w-12 h-12 rounded-full bg-[#E4FF70] flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-6 h-6 text-neutral-900" />
              </div>
              <h2 className="text-lg font-semibold text-neutral-900">submission received!</h2>
              <p className="text-sm text-neutral-400 mt-1.5 mb-8">your salary slip is under review. we&apos;ll email you once it&apos;s approved — usually within 24 hours.</p>

              <div className="border-t border-neutral-100 pt-6 text-left">
                <p className="text-sm font-medium text-neutral-900 mb-1">get weekly salary insights</p>
                <p className="text-xs text-neutral-400 mb-4">median salaries by role, city, and company — every week.</p>
                {!subscribed ? (
                  <div className="flex gap-2">
                    <input
                      type="email"
                      className={`${inputCls} flex-1`}
                      placeholder="you@example.com"
                      value={subscribeEmail}
                      onChange={(e) => setSubscribeEmail(e.target.value)}
                    />
                    <button
                      onClick={handleSubscribe}
                      disabled={!subscribeEmail || subscribing}
                      className="px-4 h-9 bg-neutral-900 text-white text-sm font-semibold rounded-lg hover:bg-neutral-700 disabled:opacity-40 transition-colors whitespace-nowrap"
                    >
                      {subscribing ? "…" : "subscribe"}
                    </button>
                  </div>
                ) : (
                  <p className="text-sm text-emerald-600 font-medium">✓ you&apos;re subscribed</p>
                )}
              </div>

              <button
                onClick={() => router.push("/")}
                className="mt-6 w-full flex items-center justify-center gap-1.5 px-4 py-2.5 bg-neutral-100 text-neutral-700 text-sm font-semibold rounded-lg hover:bg-neutral-200 transition-colors"
              >
                back to leaderboard <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      <SiteFooter />
    </div>
  );
}
