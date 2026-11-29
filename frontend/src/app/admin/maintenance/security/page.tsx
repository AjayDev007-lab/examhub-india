"use client";

import React from "react";
import AdminMaintenanceNav from "@/components/AdminMaintenanceNav";
import { Lock, AlertTriangle } from "lucide-react";

export default function AdminSecurityMonitorPage() {
  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-slate-950">
      <AdminMaintenanceNav />
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="flex items-center gap-2 text-xl font-black text-slate-900 dark:text-white"><Lock className="h-5 w-5 text-blue-600" />Security monitoring</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">This dashboard does not yet receive authentication-event or security-header audit data. Incident counts and compliance scores are intentionally not shown until a monitoring source is connected.</p>
        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-6 text-amber-950">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
          <div><strong>Monitoring setup needed</strong><p className="mt-1">Configure a security event sink and a scheduled header audit before relying on this page for operational alerts.</p></div>
        </div>
      </main>
    </div>
  );
}
