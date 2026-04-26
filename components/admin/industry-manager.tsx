"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";

type Industry = { id: string; name: string; slug: string };

export function IndustryManager({ initialIndustries }: { initialIndustries: Industry[] }) {
  const [industries, setIndustries] = useState<Industry[]>(initialIndustries);
  const [name, setName] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setCreating(true);
    setError(null);
    const res = await fetch("/api/admin/industries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: name.trim() }),
    });
    if (res.ok) {
      const created = await res.json();
      setIndustries((prev) => [...prev, created].sort((a, b) => a.name.localeCompare(b.name)));
      setName("");
    } else {
      const data = await res.json();
      setError(data.error ?? "Failed to create");
    }
    setCreating(false);
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this industry? All company tags for it will be removed.")) return;
    const res = await fetch(`/api/admin/industries/${id}`, { method: "DELETE" });
    if (res.ok) {
      setIndustries((prev) => prev.filter((i) => i.id !== id));
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleCreate} className="flex items-center gap-3">
        <input
          value={name}
          onChange={(e) => { setName(e.target.value); setError(null); }}
          placeholder="Industry name (e.g. Financial Services)"
          className="text-sm border border-neutral-200 rounded-lg px-3 py-2 w-72 focus:outline-none focus:border-neutral-400"
        />
        <button
          type="submit"
          disabled={creating || !name.trim()}
          className="text-sm px-4 py-2 bg-neutral-900 text-white rounded-lg disabled:opacity-50 hover:bg-neutral-700 transition-colors"
        >
          {creating ? "Creating…" : "Add Industry"}
        </button>
        {error && <p className="text-sm text-red-500">{error}</p>}
      </form>

      <div className="border border-neutral-200 rounded-xl overflow-hidden bg-white">
        <div className="grid grid-cols-12 gap-4 px-5 py-2.5 border-b border-neutral-100 bg-neutral-50/80 text-[11px] font-medium text-neutral-400 uppercase tracking-wider">
          <div className="col-span-5">Name</div>
          <div className="col-span-6">Slug (URL)</div>
          <div className="col-span-1" />
        </div>

        {industries.length === 0 && (
          <p className="text-sm text-neutral-400 py-8 text-center">No industries yet. Add one above.</p>
        )}

        {industries.map((industry) => (
          <div
            key={industry.id}
            className="grid grid-cols-12 gap-4 px-5 py-3.5 items-center border-b border-neutral-100 last:border-0"
          >
            <div className="col-span-5">
              <p className="text-sm font-medium text-neutral-900">{industry.name}</p>
            </div>
            <div className="col-span-6">
              <code className="text-xs text-neutral-500 font-mono">/industries/{industry.slug}</code>
            </div>
            <div className="col-span-1 flex justify-end">
              <button
                onClick={() => handleDelete(industry.id)}
                className="text-neutral-300 hover:text-red-500 transition-colors"
                title="Delete industry"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
