"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Report = { checkedAt: string; state: string; checks: { area: string; state: string; detail: string; latencyMs?: number }[] };
const colors: Record<string, string> = { OK: "text-emerald-400", WARNING: "text-amber-300", UNAVAILABLE: "text-red-400" };

export default function PlatformGuardianPage() {
  const [report, setReport] = useState<Report | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  async function load(run = false) {
    setBusy(true);
    try {
      const response = await fetch("/api/admin/platform-guardian", { method: run ? "POST" : "GET", cache: "no-store" });
      if (!response.ok) throw new Error(response.status === 401 || response.status === 403 ? "Sign in as an administrator." : "Guardian report unavailable. Check Firestore and server logs.");
      setReport((await response.json()).report);
      setNotice("");
    } catch (error) { setNotice(error instanceof Error ? error.message : "Guardian report unavailable."); }
    finally { setBusy(false); }
  }
  useEffect(() => { void load(); }, []);

  return <main className="mx-auto max-w-5xl space-y-6 p-6 text-slate-100">
    <Link href="/admin/ai" className="text-sm text-blue-400">← AI Website Manager</Link>
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div><h1 className="text-2xl font-bold">Platform Guardian</h1><p className="text-slate-300">Live checks for the website, app-facing APIs, storage, discovery and Telegram.</p></div>
      <button disabled={busy} onClick={() => void load(true)} className="rounded-lg bg-blue-600 px-4 py-2 disabled:opacity-50">{busy ? "Checking…" : "Run platform check"}</button>
    </div>
    <nav className="flex flex-wrap gap-4 text-sm text-blue-300">
      <Link href="/admin/job-review">Review jobs</Link>
      <Link href="/admin/telegram-channels">Review results and channels</Link>
      <Link href="/admin/auto-publishing">Check deliveries</Link>
    </nav>
    {notice && <p role="alert" className="text-amber-300">{notice}</p>}
    {report ? <>
      <p className="text-sm text-slate-300">Last checked {new Date(report.checkedAt).toLocaleString()} · <strong className={colors[report.state]}>{report.state}</strong></p>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{report.checks.map(check => <section key={check.area} className="rounded-xl border border-slate-700 bg-slate-900 p-4">
        <h2 className="font-semibold">{check.area}</h2>
        <p className={colors[check.state]}>{check.state}</p>
        <p className="text-sm text-slate-300">{check.detail}{check.latencyMs !== undefined ? ` · ${check.latencyMs} ms` : ""}</p>
      </section>)}</div>
    </> : !busy && <p>No saved report yet. Run a platform check to create one.</p>}
    <p className="text-sm text-slate-400">Checks are read-only. Mobile device behavior, code changes and publication require separate verification or administrator approval.</p>
  </main>;
}
