"use client";

import { useState } from "react";

type EntityType = "companies" | "roles";

export function SlugEditor({
  entityType,
  id,
  initialSlug,
}: {
  entityType: EntityType;
  id: string;
  initialSlug: string;
}) {
  const [slug, setSlug] = useState(initialSlug);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleChange(value: string) {
    setSlug(value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""));
    setError(null);
  }

  async function handleSave() {
    setSaving(true);
    setError(null);
    const res = await fetch(`/api/admin/${entityType}/${id}/slug`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug }),
    });
    if (res.ok) {
      setEditing(false);
    } else {
      const data = await res.json();
      setError(data.error ?? "Failed to save");
    }
    setSaving(false);
  }

  if (!editing) {
    return (
      <div className="flex items-center gap-2 mt-0.5">
        <code className="text-xs text-neutral-400 font-mono">/{entityType}/{slug}</code>
        <button
          onClick={() => setEditing(true)}
          className="text-xs text-neutral-400 hover:text-neutral-600 underline underline-offset-2"
        >
          edit
        </button>
      </div>
    );
  }

  return (
    <div className="mt-1 space-y-1">
      <div className="flex items-center gap-2">
        <span className="text-xs text-neutral-400 font-mono">/{entityType}/</span>
        <input
          value={slug}
          onChange={(e) => handleChange(e.target.value)}
          className="text-xs font-mono border border-neutral-200 rounded px-2 py-0.5 w-40 focus:outline-none focus:border-neutral-400"
          autoFocus
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSave();
            if (e.key === "Escape") setEditing(false);
          }}
        />
        <button
          onClick={handleSave}
          disabled={saving || !slug}
          className="text-xs px-2 py-0.5 bg-neutral-900 text-white rounded disabled:opacity-50"
        >
          {saving ? "Saving…" : "Save"}
        </button>
        <button
          onClick={() => { setEditing(false); setSlug(initialSlug); }}
          className="text-xs text-neutral-400 hover:text-neutral-600"
        >
          Cancel
        </button>
      </div>
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}
