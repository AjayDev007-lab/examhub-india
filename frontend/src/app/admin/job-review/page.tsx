"use client";
import { useCallback, useEffect, useState } from "react";
import { fetchApi } from "@/lib/api";

type Proposal = { id: string; job: { title?: string; organization_name?: string; application_end_date?: string; official_notification_url?: string; qualification?: string } };

export default function JobReviewPage() {
  const [jobs, setJobs] = useState<Proposal[]>([]);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [loadState, setLoadState] = useState<"loading" | "ready" | "error">("loading");
  const load = useCallback(async () => {
    setLoadState("loading");
    try {
      const data = await fetchApi("/api/admin/job-review", { cache: "no-store" });
      setJobs(Array.isArray(data.jobs) ? data.jobs : []);
      setLoadState("ready");
    } catch (error) {
      setLoadState("error");
      setNotice(error instanceof Error && error.message === "Review storage unavailable"
        ? "Review storage is unavailable. Check the production storage configuration."
        : "Unable to load review proposals. Please retry.");
    }
  }, []);
  useEffect(() => { void load(); }, [load]);
  async function review(id: string, decision: "APPROVE" | "REJECT") {
    if (!window.confirm(decision === "APPROVE" ? "Approve this job for channel publication?" : "Reject this job?")) return;
    setBusy(true); setNotice("");
    try {
      const data = await fetchApi("/api/admin/job-review", { method: "POST", body: JSON.stringify({ id, decision }) });
      setNotice(data.success ? (decision === "APPROVE" ? "Channel publication confirmed." : "Job rejected.") : data.message || "Review was not confirmed.");
    } catch { setNotice("Publication was not confirmed. Check the publishing queue."); }
    finally { setBusy(false); await load(); }
  }
  return <main className="min-h-screen bg-slate-950 p-6 text-slate-100"><section className="mx-auto max-w-3xl space-y-4">
    <h1 className="text-2xl font-bold">Job approval queue</h1>
    <p>Review official notices before approving channel publication.</p>
    {notice && <p role="status">{notice}</p>}
    {loadState === "loading" && <p>Loading proposals…</p>}
    {loadState === "error" && <button onClick={() => { setNotice(""); void load(); }} className="rounded-lg border border-slate-600 px-4 py-2">Retry</button>}
    {loadState === "ready" && !jobs.length && <p>No pending proposals.</p>}
    {jobs.map(({ id, job }) => <article key={id} className="rounded-xl border border-slate-700 p-4 space-y-2">
      <h2 className="text-lg font-bold">{job.title}</h2><p>{job.organization_name}</p>
      <p>Qualification: {job.qualification || "See notice"}</p><p>Deadline: {job.application_end_date || "See notice"}</p>
      {job.official_notification_url && <a className="text-blue-400 underline" href={job.official_notification_url} target="_blank" rel="noreferrer">Official notice</a>}
      <div className="flex gap-2"><button disabled={busy} onClick={() => void review(id, "APPROVE")} className="rounded-lg bg-blue-600 px-4 py-2 disabled:opacity-50">Approve and publish</button>
      <button disabled={busy} onClick={() => void review(id, "REJECT")} className="rounded-lg bg-red-700 px-4 py-2 disabled:opacity-50">Reject</button></div>
    </article>)}
  </section></main>;
}
