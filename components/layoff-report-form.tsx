"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, FileText, Loader2, Megaphone, Upload, X } from "lucide-react";
import {
  ActionCardContent,
  actionCardClass,
  buttonCls,
  inputCls,
  labelCls,
} from "@/components/action-card";

const MAX_BYTES = 4 * 1024 * 1024;
const ALLOWED = /\.(pdf|jpe?g|png)$/i;

const EMPTY = { company: "", happened_at: "", details: "", source_url: "", website: "" };

export function LayoffReportForm() {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<"idle" | "loading" | "sent" | "error">("idle");
  const [error, setError] = useState("");
  const [form, setForm] = useState(EMPTY);
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [open]);

  function openModal() {
    // Keep a half-filled form, but start fresh after a successful report.
    if (state === "sent") {
      setForm(EMPTY);
      setFile(null);
    }
    if (state !== "loading") setState("idle");
    setError("");
    setOpen(true);
  }

  const close = () => setOpen(false);

  const set = (field: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [field]: e.target.value }));

  function pickFile(f: File) {
    if (!ALLOWED.test(f.name)) {
      setError("upload a pdf, jpg or png");
      setState("error");
      return;
    }
    if (f.size > MAX_BYTES) {
      setError("file is too large (max 4 MB)");
      setState("error");
      return;
    }
    setFile(f);
    setError("");
    setState("idle");
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.source_url.trim() && !file) {
      setError("add a source link or upload a file");
      setState("error");
      return;
    }
    setState("loading");
    setError("");

    const body = new FormData();
    Object.entries(form).forEach(([k, v]) => body.append(k, v));
    if (file) body.append("source_file", file);

    try {
      const res = await fetch("/api/layoffs/report", { method: "POST", body });
      if (res.ok) {
        setState("sent");
        return;
      }
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "something went wrong, try again");
      setState("error");
    } catch {
      setError("something went wrong, try again");
      setState("error");
    }
  }

  return (
    <>
      <button type="button" onClick={openModal} className={actionCardClass}>
        <ActionCardContent
          icon={Megaphone}
          title="Know about a layoff we missed?"
          subtitle="Tell us. We verify every report and never ask who you are."
        />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-3 sm:items-center sm:p-6"
          onClick={close}
        >
          <div
            className="w-full max-w-lg max-h-[90vh] flex flex-col rounded-2xl bg-white shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="report a layoff"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-neutral-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#E4FF70] flex items-center justify-center flex-shrink-0">
                  <Megaphone className="w-4 h-4 text-neutral-800" />
                </div>
                <h3 className="text-sm font-semibold text-neutral-900">Report a layoff</h3>
              </div>
              <button
                type="button"
                onClick={close}
                className="rounded-md p-1 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700 transition-colors"
                aria-label="close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {state === "sent" ? (
              <div className="px-5 py-10 text-center">
                <div className="w-10 h-10 rounded-xl bg-[#E4FF70] flex items-center justify-center mx-auto mb-3">
                  <CheckCircle2 className="w-5 h-5 text-neutral-800" />
                </div>
                <p className="text-sm font-semibold text-neutral-900">Thanks, we got it</p>
                <p className="text-xs text-neutral-400 mt-1">
                  we&apos;ll add it to the tracker once it&apos;s verified.
                </p>
                <button type="button" onClick={close} className={`${buttonCls} mt-5`}>
                  done
                </button>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="flex flex-col min-h-0">
                <div className="px-5 py-5 space-y-4 overflow-y-auto">
                  {/* Honeypot: hidden from people, filled by bots. */}
                  <input
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    value={form.website}
                    onChange={set("website")}
                    className="hidden"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label htmlFor="report-company" className={labelCls}>company *</label>
                      <input id="report-company" required autoFocus maxLength={100} value={form.company} onChange={set("company")} className={inputCls} />
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="report-when" className={labelCls}>roughly when</label>
                      <input id="report-when" maxLength={50} placeholder="e.g. november 2026" value={form.happened_at} onChange={set("happened_at")} className={inputCls} />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="report-details" className={labelCls}>what happened *</label>
                    <textarea
                      id="report-details"
                      required
                      maxLength={1000}
                      rows={3}
                      placeholder="how many people or which teams, and anything else you know"
                      value={form.details}
                      onChange={set("details")}
                      className={`${inputCls} h-auto py-2`}
                    />
                  </div>

                  <div className="space-y-2">
                    <div>
                      <p className={labelCls}>source *</p>
                      <p className="text-xs text-neutral-400 mt-0.5">
                        add a link, upload a file, or both.
                      </p>
                    </div>
                    <input
                      id="report-source"
                      type="url"
                      aria-label="source link"
                      maxLength={500}
                      placeholder="https:// news article, linkedin post…"
                      value={form.source_url}
                      onChange={set("source_url")}
                      className={inputCls}
                    />

                    {file ? (
                      <div className="flex items-center gap-2.5 rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2">
                        <FileText className="w-4 h-4 text-neutral-400 flex-shrink-0" />
                        <span className="text-sm text-neutral-700 truncate flex-1">{file.name}</span>
                        <button
                          type="button"
                          onClick={() => setFile(null)}
                          className="rounded-md p-1 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700 transition-colors"
                          aria-label="remove file"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div
                        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                        onDragLeave={() => setDragging(false)}
                        onDrop={(e) => {
                          e.preventDefault();
                          setDragging(false);
                          const f = e.dataTransfer.files[0];
                          if (f) pickFile(f);
                        }}
                        onClick={() => document.getElementById("report-file")?.click()}
                        className={`border-2 border-dashed rounded-xl px-4 py-5 text-center cursor-pointer transition-all ${dragging ? "border-neutral-400 bg-[#E4FF70]/10" : "border-neutral-200 hover:border-neutral-400 hover:bg-neutral-50/50"}`}
                      >
                        <input
                          id="report-file"
                          type="file"
                          accept=".pdf,.jpg,.jpeg,.png"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) pickFile(f);
                            e.target.value = "";
                          }}
                        />
                        <Upload className="w-4 h-4 text-neutral-400 mx-auto mb-1.5" />
                        <p className="text-sm font-medium text-neutral-700">drop a screenshot or document</p>
                        <p className="text-xs text-neutral-400 mt-0.5">or click to browse — pdf, jpg, png up to 4mb</p>
                      </div>
                    )}
                    <p className="text-xs text-neutral-400">
                      files are only seen by our team. crop out names or anything that identifies you.
                    </p>
                  </div>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between gap-3 px-5 py-4 border-t border-neutral-100">
                  <p className="text-xs text-red-500" role="alert">{state === "error" ? error : ""}</p>
                  <button type="submit" disabled={state === "loading"} className={buttonCls}>
                    {state === "loading" && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    send report
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
