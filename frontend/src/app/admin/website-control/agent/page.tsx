"use client";

import { useCallback, useEffect, useState } from "react";
import { Activity, Bot, ExternalLink, LoaderCircle, Search, ShieldCheck } from "lucide-react";
import AdminWebsiteControlNav from "@/components/AdminWebsiteControlNav";
import { fetchApi } from "@/lib/api";

type AgentStatus = { connected: boolean; health?: Record<string, unknown>; model?: Record<string, unknown> | null; modelError?: string | null };
type Report = {
  id?: string | number;
  requested_url?: string;
  final_url?: string | null;
  website_url?: string;
  url?: string;
  review_status?: string;
  status?: string;
  decision?: string;
  classification?: string;
  confidence?: number;
  created_at?: string;
  checked_at?: string;
  analysis?: unknown;
};

export default function WebsiteAgentPage() {
  const [status, setStatus] = useState<AgentStatus | null>(null);
  const [statusError, setStatusError] = useState("");
  const [url, setUrl] = useState("");
  const [organization, setOrganization] = useState("");
  const [result, setResult] = useState<unknown>(null);
  const [telegramNotice, setTelegramNotice] = useState("");
  const [reports, setReports] = useState<Report[]>([]);
  const [busy, setBusy] = useState(false);

  const loadStatus = useCallback(async () => {
    setStatusError("");
    try {
      const response = await fetchApi("/api/admin/website-agent/status");
      setStatus(response);
      try {
        const reportResponse = await fetchApi("/api/admin/website-agent/reports");
        setReports(Array.isArray(reportResponse.reports) ? reportResponse.reports : []);
      } catch { setReports([]); }
    } catch (error) {
      setStatus(null);
      setStatusError(error instanceof Error ? error.message : "Agent status is unavailable.");
    }
  }, []);

  useEffect(() => { void loadStatus(); }, [loadStatus]);

  const verifyWebsite = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setResult(null);
    setTelegramNotice("");
    setStatusError("");
    try {
      const response = await fetchApi("/api/admin/website-agent/verify", {
        method: "POST",
        body: JSON.stringify({ url: url.trim(), organization_name: organization.trim() || undefined }),
      });
      setResult(response.result);
      setTelegramNotice(response.telegram?.status === "SENT"
        ? "Report sent to the admin Telegram chat."
        : response.telegram?.status === "PENDING_CONFIG"
          ? "Telegram notification is not configured. The report is still available here."
          : "Telegram delivery was not confirmed. The report is still available here.");
      await loadStatus();
    } catch (error) {
      setStatusError(error instanceof Error ? error.message : "Website check failed.");
    } finally {
      setBusy(false);
    }
  };

  const modelName = status?.model && typeof status.model.model_id === "string" ? status.model.model_id :
    status?.model && typeof status.model.model_name === "string" ? status.model.model_name : "Model status not reported";
  const modelBackend = status?.model && typeof status.model.backend === "string" ? status.model.backend : null;
  const modelReady = status?.model && typeof status.model.ready === "boolean" ? status.model.ready : null;

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-[#071426]">
      <AdminWebsiteControlNav />
      <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-blue-600">Admin tools</p>
            <h2 className="mt-1 flex items-center gap-2 text-2xl font-black text-slate-900 dark:text-white"><Bot /> AI website verification agent</h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">Check an official website, review evidence and keep every result pending administrator approval.</p>
          </div>
          <button onClick={() => void loadStatus()} className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold dark:border-slate-700 dark:text-white"><Activity size={16} /> Refresh status</button>
        </div>

        <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <span className={`h-3 w-3 rounded-full ${status?.connected ? "bg-emerald-500" : "bg-amber-500"}`} />
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white">{status?.connected ? "Agent service connected" : "Agent service not confirmed"}</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {status?.connected
                  ? `${modelName}${modelBackend ? ` (${modelBackend})` : ""}${modelReady === false ? " — model not ready" : modelReady === true ? " — ready" : ""}`
                  : statusError || "Checking the configured service…"}
              </p>
            </div>
          </div>
          {status?.connected && modelReady === false && (
            <p className="mt-3 text-sm text-amber-700 dark:text-amber-300">
              The agent API is reachable, but its AI model backend is not ready. Configure LLM_BACKEND=openai_compatible (with endpoint) or LLM_BACKEND=mock on the agent service.
            </p>
          )}
          {status?.modelError && <p className="mt-3 text-sm text-amber-700 dark:text-amber-300">{status.modelError}</p>}
        </div>

        <form onSubmit={verifyWebsite} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2"><ShieldCheck className="text-blue-600" size={20} /><h3 className="font-bold text-slate-900 dark:text-white">Verify a public website</h3></div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Website URL
            <input required type="url" value={url} onChange={event => setUrl(event.target.value)} placeholder="https://official.gov.in" className="mt-1 w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 dark:border-slate-700" />
          </label>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Organization name (optional)
            <input value={organization} onChange={event => setOrganization(event.target.value)} maxLength={300} className="mt-1 w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 dark:border-slate-700" />
          </label>
          <button disabled={busy || !status?.connected} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">
            {busy ? <LoaderCircle size={16} className="animate-spin" /> : <Search size={16} />} Check website <ExternalLink size={14} />
          </button>
          {!status?.connected && <p className="text-sm text-slate-500">The check is disabled until the agent service is reachable.</p>}
          {statusError && <p role="alert" className="text-sm text-red-600">{statusError}</p>}
        </form>

        {telegramNotice && <p role="status" className="mt-4 text-sm text-slate-500 dark:text-slate-300">{telegramNotice}</p>}
        {result !== null && <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"><h3 className="mb-3 font-bold text-slate-900 dark:text-white">Verification evidence and recommendation</h3><pre className="max-h-[32rem] overflow-auto whitespace-pre-wrap break-words rounded-lg bg-slate-950 p-4 text-xs text-slate-100">{JSON.stringify(result, null, 2)}</pre><p className="mt-3 text-sm text-amber-700 dark:text-amber-300">Review the source evidence in the report. This check does not publish or approve website changes.</p></section>}

        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 className="font-bold text-slate-900 dark:text-white">Recent verification history</h3>
          {reports.length ? <ul className="mt-3 divide-y divide-slate-200 dark:divide-slate-800">{reports.slice(0, 20).map((report, index) => <li key={report.id || index} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"><span className="min-w-0 break-all text-slate-700 dark:text-slate-200">{report.requested_url || report.final_url || report.website_url || report.url || "Website report"}</span><span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800 dark:bg-amber-950 dark:text-amber-200">{report.review_status || report.status || report.decision || "Pending review"}{report.classification ? ` · ${report.classification}` : ""}</span><span className="text-xs text-slate-500">{report.created_at || report.checked_at || ""}</span></li>)}</ul> : <p className="mt-2 text-sm text-slate-500">No stored agent reports are available yet.</p>}
        </section>
      </section>
    </main>
  );
}
