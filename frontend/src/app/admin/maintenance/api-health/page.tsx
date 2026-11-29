"use client";

import React, { useEffect, useState } from "react";
import AdminMaintenanceNav from "@/components/AdminMaintenanceNav";
import { Activity, AlertTriangle } from "lucide-react";
import { fetchApi } from "@/lib/api";

export default function AdminApiHealthPage() {
  const [components, setComponents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    fetchApi("/api/admin/maintenance/dashboard")
      .then((data) => setComponents(data.components || []))
      .catch(() => setUnavailable(true))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-slate-950">
      <AdminMaintenanceNav />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2"><Activity className="w-5 h-5 text-blue-500" />Service health checks</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Latest recorded checks from the maintenance service. Availability history and P95 latency are not currently collected.</p>
        </div>
        {unavailable ? (
          <div className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-950"><AlertTriangle className="h-5 w-5 shrink-0" />Health check data is temporarily unavailable.</div>
        ) : loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500">Loading recorded health checks…</div>
        ) : components.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-600">No service health checks have been recorded yet.</div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-blue-900/40 dark:bg-slate-900">
            <table className="w-full min-w-[640px] text-left text-xs text-slate-600 dark:text-slate-300">
              <thead className="border-b border-slate-100 bg-slate-50 font-bold dark:border-blue-900/30 dark:bg-slate-900/60"><tr><th className="px-4 py-3">Service</th><th className="px-4 py-3">Route</th><th className="px-4 py-3">Last latency</th><th className="px-4 py-3">HTTP status</th><th className="px-4 py-3 text-right">Recorded status</th></tr></thead>
              <tbody className="divide-y divide-slate-100 dark:divide-blue-900/20">
                {components.map((item) => <tr key={item.id}><td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">{item.name}</td><td className="px-4 py-3 font-mono">{item.route || "—"}</td><td className="px-4 py-3">{item.latency_ms == null ? "—" : `${item.latency_ms} ms`}</td><td className="px-4 py-3">{item.http_status ?? "—"}</td><td className="px-4 py-3 text-right">{item.status || "UNKNOWN"}</td></tr>)}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
