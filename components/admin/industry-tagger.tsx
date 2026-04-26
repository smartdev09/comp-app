"use client";

import { useState } from "react";

type Industry = { id: string; name: string };

export function IndustryTagger({
  companyId,
  allIndustries,
  currentIndustryIds,
}: {
  companyId: string;
  allIndustries: Industry[];
  currentIndustryIds: string[];
}) {
  const [selected, setSelected] = useState(new Set(currentIndustryIds));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleToggle(industryId: string) {
    const prev = new Set(selected);
    const next = new Set(selected);
    if (next.has(industryId)) {
      next.delete(industryId);
    } else {
      next.add(industryId);
    }
    setSelected(next);
    setError(null);
    setSaving(true);
    const res = await fetch(`/api/admin/companies/${companyId}/industries`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ industryIds: [...next] }),
    });
    if (!res.ok) {
      setSelected(prev);
      setError("Failed to save");
    }
    setSaving(false);
  }

  if (allIndustries.length === 0) {
    return <span className="text-xs text-neutral-300">No industries yet</span>;
  }

  return (
    <div className="flex flex-wrap gap-1 items-center">
      {allIndustries.map((industry) => (
        <button
          key={industry.id}
          onClick={() => handleToggle(industry.id)}
          className={`text-xs px-2 py-0.5 rounded-full border transition-colors ${
            selected.has(industry.id)
              ? "bg-neutral-900 text-white border-neutral-900"
              : "bg-white text-neutral-500 border-neutral-200 hover:border-neutral-400"
          }`}
        >
          {industry.name}
        </button>
      ))}
      {saving && <span className="text-xs text-neutral-400 ml-1">Saving…</span>}
      {error && <span className="text-xs text-red-500 ml-1">{error}</span>}
    </div>
  );
}
