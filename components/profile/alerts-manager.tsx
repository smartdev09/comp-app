"use client";

import { useState } from "react";
import { X, Bell } from "lucide-react";
import { useRouter } from "next/navigation";

type Alert = {
  id: string;
  city: string | null;
  company_id: string | null;
  role_id: string | null;
  companies: { canonical_name: string } | null;
  roles: { canonical_name: string } | null;
};

function alertLabel(alert: Alert): string {
  const parts = [
    alert.companies?.canonical_name,
    alert.roles?.canonical_name,
    alert.city,
  ].filter(Boolean);
  return parts.join(" · ");
}

export function AlertsManager({ initialAlerts }: { initialAlerts: Alert[] }) {
  const router = useRouter();
  const [alerts, setAlerts] = useState(initialAlerts);

  async function deleteAlert(id: string) {
    await fetch(`/api/alerts/${id}`, { method: "DELETE" });
    setAlerts((prev) => prev.filter((a) => a.id !== id));
    router.refresh();
  }

  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <Bell className="w-4 h-4 text-neutral-400" />
        <p className="text-sm font-medium text-neutral-900">Salary alerts</p>
        <span className="text-xs text-neutral-400">{alerts.length}/5</span>
      </div>

      {alerts.length === 0 ? (
        <p className="text-xs text-neutral-400 py-1">
          Click the bell icon on any leaderboard row to create an alert.
        </p>
      ) : (
        <div className="space-y-2">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className="flex items-center justify-between px-3 py-2 rounded-lg bg-neutral-50 border border-neutral-100"
            >
              <p className="text-sm text-neutral-700">{alertLabel(alert)}</p>
              <button
                onClick={() => deleteAlert(alert.id)}
                className="text-neutral-300 hover:text-red-500 transition-colors ml-3 flex-shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
