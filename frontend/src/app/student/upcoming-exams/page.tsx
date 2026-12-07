"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { 
  Calendar, Clock, ShieldCheck, ChevronRight, ExternalLink, 
  Search, ArrowLeft, BookOpen, AlertCircle
} from "lucide-react";
import { fetchApi } from "@/lib/api";

export default function StudentUpcomingExamsPage() {
  const [exams, setExams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    loadUpcoming();
  }, []);

  async function loadUpcoming() {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await fetchApi("/api/countdowns/exams");
      setExams(res.countdowns || []);
    } catch (err: any) {
      console.error("Failed to load upcoming exams:", err);
      setLoadError(err?.message || "Upcoming exam schedule is temporarily unavailable.");
    } finally {
      setLoading(false);
    }
  }

  const filtered = exams.filter((e) => {
    const term = search.toLowerCase();
    return (
      (e.title || "").toLowerCase().includes(term) ||
      (e.authority_code || "").toLowerCase().includes(term) ||
      (e.exam_name || "").toLowerCase().includes(term)
    );
  });

  return (
    <div className="min-h-screen bg-[#EDF0EF] dark:bg-slate-950 font-body text-[#161D1A] dark:text-slate-100 pb-20">
      <div className="mx-auto max-w-[1180px] px-4 sm:px-6 lg:px-8 pt-8 pb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-[#7C8781] dark:text-slate-400">
              <Link href="/dashboard" className="hover:text-[#161D1A] dark:hover:text-white transition-colors">Dashboard</Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <Link href="/student/countdown" className="hover:text-[#161D1A] dark:hover:text-white transition-colors">Countdown</Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-[#161D1A] dark:text-slate-200">Upcoming Exams</span>
            </div>
            <h1 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-[#161D1A] dark:text-white tracking-tight">
              Upcoming Examination Schedule
            </h1>
            <p className="mt-1 text-sm text-[#7C8781] dark:text-slate-400 max-w-xl">
              Confirmed and tentative examination dates scheduled across Indian commissions.
            </p>
          </div>

          <Link
            href="/student/countdown"
            className="inline-flex h-10 items-center gap-2 px-4 rounded-xl border border-[#E4E9E7] dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-[#161D1A] dark:text-slate-100 shadow-card hover:bg-[#F5F7F6] transition-colors self-start sm:self-auto"
          >
            <ArrowLeft className="w-4 h-4 text-[#7C8781]" />
            <span>Live Countdown Clocks</span>
          </Link>
        </div>
      </div>

      <main className="mx-auto max-w-[1180px] px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="bg-white dark:bg-slate-900 rounded-[1.125rem] border border-[#E4E9E7] dark:border-slate-800 p-4 shadow-card">
          <div className="relative w-full sm:max-w-md">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7C8781]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by exam or commission..."
              className="w-full h-11 pl-10 pr-3.5 bg-[#F5F7F6] dark:bg-slate-800 rounded-xl text-sm text-[#161D1A] dark:text-white border border-[#E4E9E7] dark:border-slate-700 placeholder:text-[#7C8781] focus:outline-none focus:border-[#3B82F6]/40 focus:bg-white dark:focus:bg-slate-900"
            />
          </div>
        </div>

        {loading ? (
          <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-[1.125rem] border border-[#E4E9E7] dark:border-slate-800 shadow-card">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-[#3B82F6] border-t-transparent mb-3" />
            <p className="text-xs text-[#7C8781] dark:text-slate-400 font-medium">Loading upcoming examination schedule...</p>
          </div>
        ) : loadError ? (
          <div className="text-center py-14 bg-white dark:bg-slate-900 rounded-[1.125rem] border border-[#E4E9E7] dark:border-slate-800 p-8 space-y-3 shadow-card">
            <AlertCircle className="w-10 h-10 text-rose-500 mx-auto" />
            <h3 className="font-display text-base font-semibold text-[#161D1A] dark:text-white">Unable to load exam dates</h3>
            <p className="text-xs text-[#7C8781] max-w-sm mx-auto">{loadError}</p>
            <button
              type="button"
              onClick={loadUpcoming}
              className="h-9 px-4 rounded-xl bg-[#3B82F6] text-white text-xs font-semibold hover:bg-[#2563EB] cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-14 bg-white dark:bg-slate-900 rounded-[1.125rem] border border-[#E4E9E7] dark:border-slate-800 p-8 space-y-3 shadow-card">
            <Calendar className="w-10 h-10 text-[#7C8781] mx-auto" />
            <h3 className="font-display text-base font-semibold text-[#161D1A] dark:text-white">No Upcoming Exams Found</h3>
            <p className="text-[#7C8781] dark:text-slate-400 text-xs max-w-sm mx-auto">
              No examinations matching your query.
            </p>
          </div>
        ) : (
          <div className="space-y-3.5">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="bg-white dark:bg-slate-900 rounded-[1.125rem] p-5 border border-[#E4E9E7] dark:border-slate-800 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-2 max-w-xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-[#3B82F6] font-mono text-[11px] font-medium">
                      {item.authority_code}
                    </span>
                    <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-green-50 dark:bg-green-950/60 text-green-600 dark:text-green-400">
                      {item.verification_status}
                    </span>
                  </div>

                  <h3 className="font-display text-base font-semibold text-[#161D1A] dark:text-white">
                    {item.title}
                  </h3>

                  <p className="text-xs text-[#7C8781] dark:text-slate-400">
                    Official Source: <strong className="text-[#161D1A] dark:text-slate-200">{item.official_source}</strong>
                  </p>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-auto">
                  <div className="text-right">
                    <span className="text-[11px] text-[#7C8781] dark:text-slate-400 block font-medium">Scheduled Date</span>
                    <span className="font-mono text-sm font-semibold text-[#161D1A] dark:text-white">
                      {new Date(item.target_date).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric"
                      })}
                    </span>
                  </div>

                  <a
                    href={item.official_portal_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-10 w-10 grid place-items-center bg-[#F5F7F6] dark:bg-slate-800 border border-[#E4E9E7] dark:border-slate-700 text-[#3B82F6] hover:bg-[#EDF0EF] rounded-xl transition-colors"
                    title="Open official notice"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
