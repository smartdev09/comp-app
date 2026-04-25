"use client";

import { useState } from "react";
import { Bell, Loader2 } from "lucide-react";

export function AddAlertButton({
  companyId,
  roleId,
  city,
}: {
  companyId: string | null;
  roleId: string | null;
  city: string;
}) {
  const [state, setState] = useState<"idle" | "loading" | "added" | "error">("idle");

  async function add() {
    setState("loading");
    const res = await fetch("/api/alerts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ company_id: companyId, role_id: roleId, city }),
    });
    setState(res.ok ? "added" : "error");
  }

  if (state === "added") {
    return <Bell className="w-3.5 h-3.5 text-neutral-900 fill-neutral-900" />;
  }

  return (
    <button
      onClick={add}
      disabled={state === "loading"}
      title={state === "error" ? "Failed — try again" : "Create alert for this combo"}
      className={`transition-colors ${state === "error" ? "text-red-400" : "text-neutral-200 hover:text-neutral-600"}`}
    >
      {state === "loading"
        ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
        : <Bell className="w-3.5 h-3.5" />}
    </button>
  );
}
