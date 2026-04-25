"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, GitMerge } from "lucide-react";

type Item = { id: string; canonical_name: string; aliases: string[] };

export function MergeTool({ items, endpoint }: { items: Item[]; endpoint: string }) {
  const router = useRouter();
  const [canonicalId, setCanonicalId] = useState("");
  const [duplicateId, setDuplicateId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleMerge() {
    if (!canonicalId || !duplicateId || canonicalId === duplicateId) {
      setError("Select two different entries");
      return;
    }
    setLoading(true);
    setError(null);
    setSuccess(null);

    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ canonicalId, duplicateId }),
    });

    if (!res.ok) {
      const { error: msg } = await res.json();
      setError(msg ?? "Merge failed");
    } else {
      const canonical = items.find((i) => i.id === canonicalId);
      const duplicate = items.find((i) => i.id === duplicateId);
      setSuccess(`Merged "${duplicate?.canonical_name}" into "${canonical?.canonical_name}"`);
      setCanonicalId("");
      setDuplicateId("");
      router.refresh();
    }
    setLoading(false);
  }

  return (
    <div className="bg-white border border-neutral-200 rounded-xl p-5 mb-6">
      <h2 className="text-sm font-semibold text-neutral-900 mb-4 flex items-center gap-2">
        <GitMerge className="w-4 h-4" /> Merge duplicates
      </h2>
      <div className="grid grid-cols-2 gap-3 mb-3">
        <div>
          <label className="text-xs font-medium text-neutral-500 mb-1 block">Keep (canonical)</label>
          <select
            className="w-full h-9 px-3 text-sm border border-neutral-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-neutral-200"
            value={canonicalId}
            onChange={(e) => setCanonicalId(e.target.value)}
          >
            <option value="">Select…</option>
            {items.map((i) => (
              <option key={i.id} value={i.id}>{i.canonical_name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs font-medium text-neutral-500 mb-1 block">Remove (duplicate)</label>
          <select
            className="w-full h-9 px-3 text-sm border border-neutral-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-neutral-200"
            value={duplicateId}
            onChange={(e) => setDuplicateId(e.target.value)}
          >
            <option value="">Select…</option>
            {items.filter((i) => i.id !== canonicalId).map((i) => (
              <option key={i.id} value={i.id}>{i.canonical_name}</option>
            ))}
          </select>
        </div>
      </div>
      <button
        onClick={handleMerge}
        disabled={!canonicalId || !duplicateId || loading}
        className="flex items-center gap-1.5 px-4 py-2 bg-neutral-900 text-white text-sm font-semibold rounded-lg hover:bg-neutral-700 disabled:opacity-40 transition-colors"
      >
        {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <GitMerge className="w-3.5 h-3.5" />}
        Merge
      </button>
      {error && <p className="mt-2 text-xs text-red-500">{error}</p>}
      {success && <p className="mt-2 text-xs text-emerald-600">{success}</p>}
    </div>
  );
}
