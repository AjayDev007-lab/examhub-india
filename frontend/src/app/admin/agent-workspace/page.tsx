"use client";
import AdminAgentChat from "@/components/AdminAgentChat";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Bot, RefreshCw } from "lucide-react";
import { fetchApi } from "@/lib/api";

const tools = [
  ["Design suggestions", "/admin/design-suggestions", "Request and review usability improvements."],
  ["Job discovery and publishing", "/admin/auto-publishing", "Run discovery and review publishing activity."],
  ["Job approval queue", "/admin/job-review", "Review official notices before publishing."],
  ["Exam and daily updates", "/admin/daily-updates", "Review update schedules and recent runs."],
  ["Results", "/admin/results", "Manage examination results."],
  ["Website verification", "/admin/website-control/agent", "Review official website evidence."],
  ["Official websites", "/admin/official-websites", "Manage official source records."],
  ["Telegram and notifications", "/admin/notifications", "Review notification settings and activity."],
  ["System health", "/admin/system-health", "Review automation tasks and logs."],
  ["Student assistant", "/assistant", "Open the student-facing exam assistant."],
  ["Admin AI tools", "/admin/ai", "Open existing AI management tools."],
];

type Card = { label: string; value: string };
export default function AgentWorkspace() {
  const [cards, setCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(false);
  const refresh = useCallback(async () => {
    setLoading(true);
    const checks: [string, string, (data: any) => string][] = [
      ["Website agent", "/api/admin/website-agent/status", d => d.connected ? "Service reachable" : "Not confirmed"],
      ["AI model", "/api/admin/website-agent/status", d => d.model?.ready === true ? "Configured as ready" : "Readiness not confirmed"],
      ["Job review queue", "/api/admin/job-review", d => Array.isArray(d.jobs) ? `${d.jobs.length} pending (up to 50)` : "Not confirmed"],
    ];
    const results = await Promise.all(checks.map(async ([label, path, describe]) => {
      try { return { label, value: describe(await fetchApi(path, { cache: "no-store" })) }; }
      catch { return { label, value: "Unavailable" }; }
    }));
    setCards(results);
    setLoading(false);
  }, []);
  useEffect(() => { void refresh(); }, [refresh]);
  return <main className="min-h-screen bg-slate-950 p-5 text-slate-100 sm:p-8">
    <section className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div><p className="text-sm font-semibold text-blue-400">Admin tools</p>
          <h1 className="flex items-center gap-2 text-3xl font-bold"><Bot /> AI Agent Workspace</h1>
          <p className="mt-2 text-slate-400">Manage discovery, reviews, updates and assistant tools.</p></div>
        <button onClick={() => void refresh()} disabled={loading} className="flex items-center gap-2 rounded-xl border border-slate-700 px-4 py-2"><RefreshCw size={16} className={loading ? "animate-spin" : ""} /> Refresh</button>
      </header>
      <section aria-label="Current service status" className="grid gap-3 sm:grid-cols-3">
        {loading && <p>Checking services…</p>}
        {cards.map(c => <div key={c.label} className="rounded-2xl border border-slate-800 bg-slate-900 p-4"><p className="text-sm text-slate-400">{c.label}</p><p className="mt-1 font-semibold">{c.value}</p></div>)}
      </section>
      <section><h2 className="mb-3 text-xl font-bold">Agent tools</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{tools.map(([title, href, description]) =>
          <Link key={href} href={href} className="rounded-2xl border border-slate-800 bg-slate-900 p-5 hover:border-blue-500 focus-visible:outline-blue-400">
            <h3 className="font-bold text-blue-300">{title}</h3><p className="mt-2 text-sm text-slate-400">{description}</p>
          </Link>)}</div>
      </section>
      <p className="text-sm text-slate-400">Private Telegram commands include /help, /jobs, /pendingjobs and /report. Public job publication requires approval in the review queue.</p>
    </section>
    <AdminAgentChat />
  </main>;
}