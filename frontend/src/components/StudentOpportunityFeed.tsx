"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Bookmark, BookmarkCheck, Briefcase, Calendar, ExternalLink, RefreshCw } from "lucide-react";
import { fetchApi } from "@/lib/api";

type Job = {
  id: number; slug: string; title: string; organization_name?: string;
  qualification?: string; location?: string; application_end_date?: string;
  official_application_url?: string; is_saved?: boolean;
  updated_at?: string;
};

export default function StudentOpportunityFeed() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [saveMessage, setSaveMessage] = useState("");
  const [saving, setSaving] = useState<number | null>(null);

  const load = useCallback(async () => {
    setStatus("loading");
    try {
      const data = await fetchApi("/api/jobs?limit=4&sort_by=latest");
      setJobs(Array.isArray(data.jobs) ? data.jobs.filter((job: Job) => job.slug && job.title) : []);
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function toggleSave(job: Job) {
    if (saving !== null) return;
    setSaving(job.id);
    setSaveMessage("");
    try {
      const data = await fetchApi(`/api/jobs/${encodeURIComponent(job.slug)}/save`, { method: "POST" });
      if (typeof data.saved !== "boolean") throw new Error("Unexpected response");
      setJobs(current => current.map(item => item.id === job.id ? { ...item, is_saved: data.saved } : item));
      setSaveMessage(data.saved ? "Job saved." : "Job removed from saved items.");
    } catch {
      setSaveMessage("Could not update saved jobs. Please try again.");
    } finally { setSaving(null); }
  }

  return <section aria-labelledby="opportunities-title" className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h2 id="opportunities-title" className="text-lg font-bold text-slate-900 dark:text-white">Latest job notifications</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">Explore recent openings and check the official notice before applying.</p></div>
      <div className="flex gap-2">
        <Link href="/jobs/saved" className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold dark:border-slate-600">Saved jobs</Link>
        <Link href="/jobs" className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">All jobs</Link>
      </div>
    </div>
    {status === "loading" && <p role="status" className="text-sm text-slate-500">Loading job notifications…</p>}
    {status === "error" && <div role="alert" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
      Job notifications could not be loaded. <button onClick={() => void load()} className="inline-flex items-center gap-1 font-bold underline"><RefreshCw size={14} /> Retry</button>
    </div>}
    {status === "ready" && jobs.length === 0 && <p className="rounded-xl border border-slate-200 p-4 text-sm text-slate-600 dark:border-slate-700 dark:text-slate-300">No job notifications are available right now. Check the jobs page for more options.</p>}
    {status === "ready" && <div className="grid gap-3 md:grid-cols-2">
      {jobs.map(job => <article key={job.id} className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
        <div className="flex items-start gap-3"><span className="rounded-xl bg-blue-100 p-2 text-blue-700 dark:bg-blue-950 dark:text-blue-300"><Briefcase size={18} /></span>
          <div className="min-w-0"><h3 className="font-bold text-slate-900 dark:text-white">{job.title}</h3><p className="text-sm text-slate-500 dark:text-slate-400">{job.organization_name || "Organization listed in notice"}</p></div></div>
        <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{[job.qualification, job.location].filter(Boolean).join(" · ") || "See listing for eligibility and location"}</p>
        <p className="mt-2 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400"><Calendar size={14} /> {job.application_end_date ? `Deadline ${new Date(job.application_end_date).toLocaleDateString("en-IN")}` : "Deadline not listed"}</p>
        {job.updated_at && !Number.isNaN(Date.parse(job.updated_at)) && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Updated {new Date(job.updated_at).toLocaleDateString("en-IN")}</p>}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Link href={`/jobs/${encodeURIComponent(job.slug)}`} className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700">View job</Link>
          <button disabled={saving !== null} onClick={() => void toggleSave(job)} className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold dark:border-slate-600">{job.is_saved ? <BookmarkCheck size={14} /> : <Bookmark size={14} />}{job.is_saved ? "Saved" : "Save"}</button>
          {job.official_application_url && /^https?:\/\//i.test(job.official_application_url) && <a href={job.official_application_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 dark:text-blue-300">Official portal <ExternalLink size={13} /></a>}
        </div>
      </article>)}
    </div>}
    <p role="status" className="text-xs text-slate-500 dark:text-slate-400">{saveMessage}</p>
  </section>;
}
