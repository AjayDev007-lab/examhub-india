"use client";
import { useCallback, useEffect, useState } from "react";
import { fetchApi } from "@/lib/api";

type Proposal = { id: string; job: { title?: string; organization_name?: string; application_end_date?: string; official_notification_url?: string; qualification?: string } };

export default function JobReviewPage() {
  const [jobs, setJobs] = useState<Proposal[]>([]);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    try { const data = await fetchApi("/api/admin/job-review"); setJobs(data.jobs || []); }
    catch { setNotice("Unable to load review proposals."); }
  }, []);
  useEffect(() => { void load(); }, [load]);
  async function approve(id: string) {
    if (!window.confirm("Approve this job for channel publication?")) return;
    setBusy(true); setNotice("");
    try {
      const data = await fetchApi("/api/admin/job-review", { method: "POST", body: JSON.stringify({ id }) });
      setNotice(data.success ? "Channel publication confirmed." : "Publication was not confirmed. Check the publishing queue.");
    } catch { setNotice("Publication was not confirmed. Check the publishing queue."); }
    finally { setBusy(false); await load(); }
  }
  return <main className="min-h-screen bg-slate-950 p-6 text-slate-100"><section className="mx-auto max-w-3xl space-y-4">
    <h1 className="text-2xl font-bold">Job approval queue</h1>
    <p>Review official notices before approving channel publication.</p>
    {notice && <p role="status">{notice}</p>}
    {!jobs.length && <p>No pending proposals are currently loaded.</p>}
    {jobs.map(({ id, job }) => <article key={id} className="rounded-xl border border-slate-700 p-4 space-y-2">
      <h2 className="text-lg font-bold">{job.title}</h2><p>{job.organization_name}</p>
      <p>Qualification: {job.qualification || "See notice"}</p><p>Deadline: {job.application_end_date || "See notice"}</p>
      {job.official_notification_url && <a className="text-blue-400 underline" href={job.official_notification_url} target="_blank" rel="noreferrer">Official notice</a>}
      <div><button disabled={busy} onClick={() => void approve(id)} className="rounded-lg bg-blue-600 px-4 py-2 disabled:opacity-50">Approve and publish</button></div>
    </article>)}
  </section></main>;
}
