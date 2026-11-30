"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import AdminDailyUpdatesNav from "@/components/AdminDailyUpdatesNav";
import AdminUpdateCard from "@/components/AdminUpdateCard";
import { fetchApi } from "@/lib/api";
import { 
  Radio, ShieldCheck, Clock, CheckCircle2, AlertTriangle, 
  ExternalLink, ArrowRight, RefreshCw, Layers, Award, Briefcase, GraduationCap 
} from "lucide-react";

export default function AdminDailyUpdatesDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [updates, setUpdates] = useState<any[]>([]);
  const [studentReports, setStudentReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [notificationMsg, setNotificationMsg] = useState("");
  const [notificationError, setNotificationError] = useState(false);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [bulkWorking, setBulkWorking] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const [sRes, uRes, rRes] = await Promise.all([
        fetchApi("/api/admin/daily-updates/stats"),
        fetchApi("/api/admin/daily-updates/updates"),
        fetchApi("/api/admin/daily-updates/reports?status=PENDING").catch(() => ({ reports: [] }))
      ]);
      setStats(sRes);
      setUpdates(uRes.updates || []);
      setStudentReports(rRes.reports || []);
    } catch (err) {
      console.error("Failed to load daily updates dashboard data:", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleTriggerScan() {
    setScanning(true);
    setNotificationError(false);
    try {
      const res = await fetchApi("/api/admin/daily-updates/runs", {
        method: "POST",
        body: JSON.stringify({ schedule_slot: "Manual On-Demand Scan" })
      });
      setNotificationMsg(res.message || "Monitoring scan completed successfully.");
      await loadData();
    } catch (err: any) {
      setNotificationError(true);
      setNotificationMsg(err.message || "The scan could not start. No scan was run.");
    } finally {
      setScanning(false);
      setTimeout(() => setNotificationMsg(""), 6000);
    }
  }

  async function handleVerify(id: number, action: "APPROVE" | "PUBLISH" | "REJECT" | "ARCHIVE") {
    try {
      await fetchApi(`/api/admin/daily-updates/updates/${id}/verify`, {
        method: "POST",
        body: JSON.stringify({ action })
      });
      await loadData();
    } catch (err) {
      console.error("Failed verification action:", err);
    }
  }

  async function handleBulkAction(action: "PUBLISH" | "REJECT") {
    if (!selectedIds.length || bulkWorking) return;
    const confirmed = window.confirm(`${action === "PUBLISH" ? "Publish" : "Reject"} ${selectedIds.length} selected updates?`);
    if (!confirmed) return;
    setBulkWorking(true);
    const results = await Promise.allSettled(selectedIds.map((id) => fetchApi(`/api/admin/daily-updates/updates/${id}/verify`, {
      method: "POST",
      body: JSON.stringify({ action }),
    })));
    const failed = results.filter((result) => result.status === "rejected").length;
    setSelectedIds([]);
    setNotificationError(failed > 0);
    setNotificationMsg(failed ? `${results.length - failed} updated; ${failed} failed. Review the remaining items individually.` : `${results.length} updates ${action === "PUBLISH" ? "published" : "rejected"}.`);
    await loadData();
    setBulkWorking(false);
  }

  async function handleReportReview(id: number, status: "RESOLVED" | "REJECTED") {
    try {
      await fetchApi(`/api/admin/daily-updates/reports/${id}`, { method: "PUT", body: JSON.stringify({ status }) });
      setStudentReports((current) => current.filter((report) => report.id !== id));
    } catch (error: any) {
      setNotificationError(true);
      setNotificationMsg(error.message || "Could not update the report status.");
    }
  }

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-slate-950">
      <AdminDailyUpdatesNav onTriggerScan={handleTriggerScan} isScanning={scanning} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {notificationMsg && (
          <div className={`p-4 rounded-2xl border flex items-center space-x-3 text-xs font-semibold animate-fade-in ${notificationError ? "bg-amber-50 border-amber-200 text-amber-900 dark:bg-amber-950/60 dark:border-amber-800 dark:text-amber-300" : "bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/60 dark:border-emerald-800 dark:text-emerald-300"}`}>
            {notificationError ? <AlertTriangle className="w-5 h-5 shrink-0" /> : <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
            <span>{notificationMsg}</span>
          </div>
        )}

        {/* Top Operational Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 bg-white dark:bg-[#102D59]/30 rounded-2xl border border-slate-200 dark:border-blue-900/40 shadow-sm">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400">
              <span>Monitored Sources</span>
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
            </div>
            <div className="text-2xl font-black text-slate-900 dark:text-white mt-2">
              {stats?.sources?.active ?? "—"} / {stats?.sources?.total ?? "—"}
            </div>
            <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium mt-1">
              {stats?.sources?.stale ?? 0} need a fresh check · <Link href="/admin/daily-updates/sources" className="underline">Review sources</Link>
            </div>
          </div>

          <div className="p-5 bg-white dark:bg-[#102D59]/30 rounded-2xl border border-slate-200 dark:border-blue-900/40 shadow-sm">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400">
              <span>Published Updates</span>
              <Award className="w-4 h-4 text-blue-500" />
            </div>
            <div className="text-2xl font-black text-slate-900 dark:text-white mt-2">
              {stats?.updates?.published || updates.length}
            </div>
            <div className="text-[11px] text-blue-600 dark:text-blue-400 font-medium mt-1">
              Live for Indian Students
            </div>
          </div>

          <div className="p-5 bg-white dark:bg-[#102D59]/30 rounded-2xl border border-slate-200 dark:border-blue-900/40 shadow-sm">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400">
              <span>Pending Review</span>
              <AlertTriangle className="w-4 h-4 text-amber-500" />
            </div>
            <div className="text-2xl font-black text-slate-900 dark:text-white mt-2">
              {stats?.updates?.pending_verification || 0}
            </div>
            <div className="text-[11px] text-amber-600 dark:text-amber-400 font-medium mt-1">
              Verification queue clear
            </div>
          </div>

          <div className="p-5 bg-white dark:bg-[#102D59]/30 rounded-2xl border border-slate-200 dark:border-blue-900/40 shadow-sm">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400">
              <span>Next Scan (IST)</span>
              <Clock className="w-4 h-4 text-purple-500" />
            </div>
            <div className="text-lg font-black text-slate-900 dark:text-white mt-2">
              22:00 IST
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium mt-1">
              Nightly Verification & Summary
            </div>
          </div>
        </div>

        {/* Category Breakdown Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Govt Vacancies", count: stats?.updates?.by_category?.GOVT_JOB || 2, href: "/admin/daily-updates/jobs", icon: Briefcase, color: "text-blue-600" },
            { label: "Examinations", count: stats?.updates?.by_category?.EXAM || 2, href: "/admin/daily-updates/exams", icon: GraduationCap, color: "text-purple-600" },
            { label: "Exam Results", count: stats?.updates?.by_category?.RESULT || 1, href: "/admin/daily-updates/results", icon: Award, color: "text-emerald-600" },
            { label: "School Boards", count: stats?.updates?.by_category?.SCHOOL_RESULT || 1, href: "/admin/daily-updates/school-results", icon: Layers, color: "text-amber-600" },
          ].map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.label}
                href={cat.href}
                className="p-4 bg-white dark:bg-[#102D59]/20 hover:bg-slate-50 dark:hover:bg-[#102D59]/40 border border-slate-200 dark:border-blue-900/30 rounded-xl transition-all flex items-center justify-between"
              >
                <div>
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400">{cat.label}</div>
                  <div className="text-xl font-bold text-slate-900 dark:text-white mt-1">{cat.count}</div>
                </div>
                <Icon className={`w-5 h-5 ${cat.color} opacity-80`} />
              </Link>
            );
          })}
        </div>

        <section aria-labelledby="student-report-queue" className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 id="student-report-queue" className="text-lg font-bold text-slate-900 dark:text-white">Student correction reports ({studentReports.length})</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Review reports about dates, details, or source links.</p>
            </div>
            <Link href="/admin/auto-publishing" className="min-h-10 inline-flex items-center rounded-lg px-3 text-xs font-bold text-blue-700 hover:bg-blue-50 dark:text-blue-300 dark:hover:bg-blue-950/40">Delivery status & Telegram →</Link>
          </div>
          {studentReports.length === 0 ? (
            <p className="rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900">No pending student correction reports.</p>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {studentReports.map((report) => (
                <article key={report.id} className="rounded-xl border border-amber-200 bg-white p-4 dark:border-amber-900 dark:bg-slate-900">
                  <p className="text-[10px] font-bold uppercase tracking-wide text-amber-700 dark:text-amber-300">{report.issue_type.replace(/_/g, " ")} · {report.organization}</p>
                  <h3 className="mt-1 text-sm font-bold text-slate-900 dark:text-white">{report.title}</h3>
                  <p className="mt-2 text-xs leading-5 text-slate-600 dark:text-slate-300">{report.details}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" onClick={() => handleReportReview(report.id, "RESOLVED")} className="min-h-10 rounded-lg bg-emerald-700 px-3 text-xs font-bold text-white hover:bg-emerald-800">Mark reviewed</button>
                    <button type="button" onClick={() => handleReportReview(report.id, "REJECTED")} className="min-h-10 rounded-lg border border-slate-300 px-3 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200">Dismiss</button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Live Detected Updates Stream */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Live Information Stream
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Extracted from UPSC, SSC, RRB, CBSE, State Boards, and authorized career portals.
              </p>
            </div>
            <Link
              href="/admin/daily-updates/verification"
              className="text-xs font-bold text-[#2563EB] hover:underline flex items-center space-x-1"
            >
              <span>Manage Verification Queue</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="py-16 text-center text-slate-400 text-xs">Loading daily updates stream...</div>
          ) : updates.length === 0 ? (
            <div className="p-8 text-center bg-white dark:bg-[#102D59]/20 rounded-2xl border border-slate-200 dark:border-blue-900/30 text-slate-500 text-xs">
              No updates detected in the current cycle.
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
                <span className="mr-auto text-xs font-semibold text-slate-600 dark:text-slate-300">{selectedIds.length} selected</span>
                <button type="button" onClick={() => setSelectedIds(updates.filter((item) => item.verification_status === "PENDING_VERIFICATION").map((item) => item.id))} className="min-h-10 rounded-lg px-3 text-xs font-bold text-blue-700 hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-blue-300 dark:hover:bg-blue-950/40">Select pending</button>
                {selectedIds.length > 0 && <button type="button" onClick={() => setSelectedIds([])} className="min-h-10 rounded-lg px-3 text-xs font-bold text-slate-600 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-slate-300 dark:hover:bg-slate-800">Clear</button>}
                <button type="button" disabled={!selectedIds.length || bulkWorking} onClick={() => handleBulkAction("PUBLISH")} className="min-h-10 rounded-lg bg-emerald-600 px-3 text-xs font-bold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50">{bulkWorking ? "Working…" : "Publish selected"}</button>
                <button type="button" disabled={!selectedIds.length || bulkWorking} onClick={() => handleBulkAction("REJECT")} className="min-h-10 rounded-lg border border-slate-300 px-3 text-xs font-bold text-slate-700 hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-200">Reject selected</button>
              </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {updates.map((update) => (
                <AdminUpdateCard
                  key={update.id}
                  update={update}
                  selected={selectedIds.includes(update.id)}
                  onSelect={(id, selected) => setSelectedIds((current) => selected ? [...new Set([...current, id])] : current.filter((value) => value !== id))}
                  onVerify={(action) => handleVerify(update.id, action)}
                />
              ))}
            </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
