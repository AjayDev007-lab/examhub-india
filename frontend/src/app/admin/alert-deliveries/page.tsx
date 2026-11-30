"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, RefreshCw, MailCheck, MailWarning } from "lucide-react";
import { fetchApi } from "@/lib/api";

type Delivery = { id: number; recipient: string | null; status: string; provider: string; error_message: string | null; sent_at: string | null; notification_id: number | null };

export default function AlertDeliveriesPage() {
  const [items, setItems] = useState<Delivery[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  async function load() {
    setLoading(true); setError("");
    try { const result = await fetchApi("/api/admin/alert-deliveries?limit=200"); setItems(result.deliveries || []); }
    catch (e: any) { setError(e.message || "Could not load delivery history"); }
    finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, []);
  const failed = items.filter((item) => item.status === "FAILED").length;
  return <main className="mx-auto max-w-6xl space-y-6 p-4 sm:p-8">
    <Link href="/admin/dashboard" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-blue-700"><ArrowLeft className="h-4 w-4"/> Admin dashboard</Link>
    <header className="flex flex-wrap items-center justify-between gap-3">
      <div><h1 className="text-2xl font-bold text-slate-900">Student alert deliveries</h1><p className="mt-1 text-sm text-slate-600">Email job alert delivery history from the database.</p></div>
      <button onClick={() => void load()} disabled={loading} className="inline-flex min-h-11 items-center gap-2 rounded-lg border px-4 text-sm font-semibold"><RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}/>Refresh</button>
    </header>
    <section className="grid gap-3 sm:grid-cols-3">
      <div className="rounded-xl border bg-white p-4"><p className="text-sm text-slate-500">Logged deliveries</p><p className="mt-1 text-2xl font-bold">{items.length}</p></div>
      <div className="rounded-xl border bg-white p-4"><p className="text-sm text-slate-500">Delivered</p><p className="mt-1 text-2xl font-bold text-emerald-700">{items.filter(x => x.status === "DELIVERED").length}</p></div>
      <div className="rounded-xl border bg-white p-4"><p className="text-sm text-slate-500">Failed</p><p className="mt-1 text-2xl font-bold text-red-700">{failed}</p></div>
    </section>
    {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
    <section className="overflow-hidden rounded-xl border bg-white">
      <div className="divide-y">{items.map((item) => <article key={item.id} className="grid gap-2 p-4 sm:grid-cols-[1fr_auto] sm:items-center">
        <div className="min-w-0"><p className="break-all font-medium text-slate-900">{item.recipient || "Recipient unavailable"}</p><p className="mt-1 text-xs text-slate-500">Job record #{item.notification_id ?? "—"} · {item.provider} · {item.sent_at ? new Date(item.sent_at).toLocaleString() : "Pending"}</p>{item.error_message && <p className="mt-1 text-xs text-red-700">{item.error_message}</p>}</div>
        <span className={`inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${item.status === "DELIVERED" ? "bg-emerald-50 text-emerald-800" : item.status === "FAILED" ? "bg-red-50 text-red-800" : "bg-amber-50 text-amber-800"}`}>{item.status === "FAILED" ? <MailWarning className="h-3.5 w-3.5"/> : <MailCheck className="h-3.5 w-3.5"/>}{item.status}</span>
      </article>)}{!loading && !items.length && <p className="p-8 text-center text-sm text-slate-500">No alert delivery logs yet. They’ll appear after the scheduled dispatch runs.</p>}</div>
    </section>
  </main>;
}
