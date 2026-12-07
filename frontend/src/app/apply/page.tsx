"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { 
  Search, Award, Filter, Calendar, Building2, MapPin, ExternalLink, 
  Clock, ShieldCheck, CheckCircle2, AlertCircle, FileText, Download,
  ArrowRight, Sparkles, PlusCircle, Check, HelpCircle, ChevronRight, X
} from "lucide-react";
import { fetchApi } from "@/lib/api";

const CATEGORIES = [
  { id: "ALL", name: "All Exams", icon: Sparkles },
  { id: "CENTRAL_GOVERNMENT", name: "Central Government", path: "/apply/central-government" },
  { id: "STATE_GOVERNMENT", name: "State Government", path: "/apply/state-government" },
  { id: "RAILWAY", name: "Railway", path: "/apply/railway" },
  { id: "BANKING", name: "Banking", path: "/apply/banking" },
  { id: "DEFENCE", name: "Defence", path: "/apply/defence" },
  { id: "ENTRANCE", name: "Entrance Tests", path: "/apply/entrance" },
  { id: "MEDICAL", name: "Medical", path: "/apply/medical" },
  { id: "ENGINEERING", name: "Engineering", path: "/apply/engineering" },
  { id: "TEACHING", name: "Teaching", path: "/apply/teaching" },
  { id: "UNIVERSITY", name: "University", path: "/apply/university" },
  { id: "CLOSING_SOON", name: "Closing Soon", path: "/apply/closing-soon" },
  { id: "UPCOMING", name: "Upcoming", path: "/apply/upcoming" },
];

export default function ExamApplicationPortalPage() {
  const [exams, setExams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("ALL");
  const [savedTrackerIds, setSavedTrackerIds] = useState<number[]>([]);
  
  // Official Apply Outgoing Modal
  const [activeRedirectExam, setActiveRedirectExam] = useState<any | null>(null);

  useEffect(() => {
    loadExams();
    loadSavedApplications();
  }, [selectedCategory, selectedStatus]);

  async function loadExams() {
    setLoading(true);
    setLoadError(null);
    try {
      const params = new URLSearchParams();
      if (selectedCategory !== "ALL") params.append("category", selectedCategory);
      if (selectedStatus !== "ALL") params.append("status", selectedStatus);
      if (searchQuery.trim()) params.append("q", searchQuery.trim());

      const res = await fetchApi(`/api/apply/exams?${params.toString()}`);
      setExams(res.exams || []);
    } catch (err: any) {
      console.error("Failed to load exams:", err);
      setLoadError(err?.message || "Examination directory is currently unavailable. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function loadSavedApplications() {
    try {
      const res = await fetchApi("/api/student/applications");
      const ids = (res.applications || []).map((a: any) => a.exam_id);
      setSavedTrackerIds(ids);
    } catch (_) {}
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadExams();
  };

  const handleTrackApplication = async (exam: any) => {
    try {
      await fetchApi("/api/student/applications", {
        method: "POST",
        body: JSON.stringify({
          exam_id: exam.id,
          exam_slug: exam.slug,
          exam_name: exam.name,
          authority_code: exam.authority_code,
          conducting_authority: exam.conducting_authority,
          status: "APPLICATION_STARTED",
          notes: `Added from Exam Application Portal. Last date: ${new Date(exam.application_end_date).toLocaleDateString()}`
        })
      });
      setSavedTrackerIds((prev) => [...prev, exam.id]);
    } catch (err: any) {
      alert(err.message || "Failed to add to tracker");
    }
  };

  const handleApplyClick = async (exam: any) => {
    setActiveRedirectExam(exam);
    // Track click asynchronously
    try {
      fetchApi(`/api/apply/exams/${exam.slug}/click`, { method: "POST" });
    } catch (_) {}
  };

  return (
    <div className="min-h-screen bg-[#EDF0EF] dark:bg-slate-950 font-body text-[#161D1A] dark:text-slate-100 pb-20">
      {/* 1. STUDIO PAGE HEADER */}
      <div className="mx-auto max-w-[1180px] px-4 sm:px-6 lg:px-8 pt-8 pb-6">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-[#7C8781] dark:text-slate-400">
              <Link href="/" className="hover:text-[#161D1A] dark:hover:text-white transition-colors">Home</Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-[#161D1A] dark:text-slate-200">Examinations</span>
            </div>
            <h1 className="mt-2 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#161D1A] dark:text-white">
              Examination Application Directory
            </h1>
            <p className="mt-1.5 text-sm text-[#7C8781] dark:text-slate-400 max-w-2xl leading-relaxed">
              Verified examination schedules, eligibility rules, notification gazettes, and direct official portal links.
            </p>
          </div>
          <Link
            href="/student/my-applications"
            className="inline-flex h-10 shrink-0 items-center gap-2 rounded-xl border border-[#E4E9E7] dark:border-slate-700 bg-white dark:bg-slate-900 px-4 text-xs sm:text-sm font-medium text-[#161D1A] dark:text-slate-100 shadow-card hover:bg-[#F5F7F6] dark:hover:bg-slate-800 transition-colors"
          >
            <span>My Application Tracker</span>
            <ChevronRight className="w-4 h-4 text-[#7C8781]" />
          </Link>
        </div>

        {/* Search & Filter Card */}
        <div className="mt-6 rounded-[1.125rem] bg-white dark:bg-slate-900 border border-[#E4E9E7] dark:border-slate-800 p-4 sm:p-5 shadow-card space-y-4">
          <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7C8781]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by Exam Name or Authority (e.g., UPSC, NEET, SSC, RRB)..."
                className="h-11 w-full pl-10 pr-4 rounded-xl bg-[#F5F7F6] dark:bg-slate-800 border border-[#E4E9E7] dark:border-slate-700 text-[#161D1A] dark:text-white text-sm placeholder:text-[#7C8781] focus:outline-none focus:border-[#3B82F6]/40 focus:bg-white dark:focus:bg-slate-900"
              />
            </div>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="h-11 px-3.5 rounded-xl border border-[#E4E9E7] dark:border-slate-700 bg-[#F5F7F6] dark:bg-slate-800 text-xs sm:text-sm font-medium text-[#161D1A] dark:text-slate-200 focus:outline-none focus:border-[#3B82F6]/40"
            >
              <option value="ALL">All Statuses</option>
              <option value="APPLICATION_OPEN">Application Open</option>
              <option value="CLOSING_SOON">Closing Soon</option>
              <option value="UPCOMING">Upcoming</option>
              <option value="NOTIFICATION_RELEASED">Notification Released</option>
            </select>
            <button
              type="submit"
              className="h-11 px-5 bg-[#3B82F6] hover:bg-[#2563EB] text-white font-semibold rounded-xl text-sm shadow-cta transition-colors shrink-0 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Search className="w-4 h-4" />
              <span>Search</span>
            </button>
          </form>

          {/* Category Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none border-t border-[#E4E9E7] dark:border-slate-800 pt-3.5">
            {CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3.5 py-1.5 rounded-full border text-xs font-medium whitespace-nowrap transition-colors shrink-0 cursor-pointer ${
                    isSelected
                      ? "border-[#3B82F6]/30 bg-[#3B82F6]/10 text-[#3B82F6] font-semibold"
                      : "border-[#E4E9E7] dark:border-slate-700 bg-[#F5F7F6] dark:bg-slate-800 text-[#7C8781] dark:text-slate-300 hover:text-[#161D1A] dark:hover:text-white"
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3. CONTROLS & EXAM LIST */}
      <section className="mx-auto max-w-[1180px] px-4 sm:px-6 lg:px-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-semibold text-[#161D1A] dark:text-white">
            {selectedCategory === "ALL" ? "All Examinations" : CATEGORIES.find(c => c.id === selectedCategory)?.name}
          </h2>
          <p className="text-xs text-[#7C8781] dark:text-slate-400">
            <span className="font-mono font-semibold text-[#161D1A] dark:text-white">{exams.length}</span> examinations
          </p>
        </div>

        {/* Exams Grid / Error / Empty */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="bg-white dark:bg-slate-900 rounded-[1.125rem] p-6 border border-[#E4E9E7] dark:border-slate-800 animate-pulse space-y-4">
                <div className="h-5 bg-[#F5F7F6] dark:bg-slate-800 rounded w-1/3" />
                <div className="h-5 bg-[#F5F7F6] dark:bg-slate-800 rounded w-3/4" />
                <div className="h-20 bg-[#F5F7F6] dark:bg-slate-800/60 rounded" />
              </div>
            ))}
          </div>
        ) : loadError ? (
          <div className="bg-white dark:bg-slate-900 rounded-[1.125rem] p-10 text-center border border-[#E4E9E7] dark:border-slate-800 shadow-card max-w-lg mx-auto space-y-3">
            <AlertCircle className="w-10 h-10 text-rose-500 mx-auto" />
            <h3 className="font-display text-base font-semibold text-[#161D1A] dark:text-white">Unable to load examinations</h3>
            <p className="text-xs text-[#7C8781] dark:text-slate-400 leading-relaxed">{loadError}</p>
            <button
              type="button"
              onClick={loadExams}
              className="h-10 px-4 bg-[#3B82F6] hover:bg-[#2563EB] text-white rounded-xl text-xs font-semibold shadow-cta cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : exams.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-[1.125rem] p-10 text-center border border-[#E4E9E7] dark:border-slate-800 shadow-card max-w-lg mx-auto space-y-3">
            <AlertCircle className="w-10 h-10 text-[#7C8781] mx-auto" />
            <h3 className="font-display text-base font-semibold text-[#161D1A] dark:text-white">No examinations found</h3>
            <p className="text-xs text-[#7C8781] leading-relaxed">
              No active examinations matched your query. Try clearing filters or searching for keywords like UPSC, SSC, NEET, or RRB.
            </p>
            <button
              type="button"
              onClick={() => { setSelectedCategory("ALL"); setSelectedStatus("ALL"); setSearchQuery(""); }}
              className="h-10 px-4 bg-[#161D1A] dark:bg-white text-white dark:text-[#161D1A] rounded-xl text-xs font-medium cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {exams.map((exam) => {
              const isClosingSoon = exam.status === "CLOSING_SOON";
              const isSavedInTracker = savedTrackerIds.includes(exam.id);

              return (
                <div
                  key={exam.id}
                  className="bg-white dark:bg-slate-900 rounded-[1.125rem] p-5 border border-[#E4E9E7] dark:border-slate-800 shadow-card hover:border-[#3B82F6]/40 transition-colors flex flex-col justify-between group"
                >
                  <div className="space-y-3.5">
                    {/* Header Badges */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-medium bg-blue-50 dark:bg-blue-950/60 text-[#3B82F6]">
                          {exam.authority_code}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#F5F7F6] dark:bg-slate-800 text-[#7C8781]">
                          {exam.category_label}
                        </span>
                      </div>

                      {isClosingSoon ? (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#F4C542]/20 text-[#8a6a12] dark:text-[#F4C542]">
                          Closing soon
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-green-50 dark:bg-green-950/60 text-green-600 dark:text-green-400">
                          {exam.status === "APPLICATION_OPEN" ? "Apply Open" : exam.status === "UPCOMING" ? "Upcoming" : "Released"}
                        </span>
                      )}
                    </div>

                    {/* Title & Conducting Body */}
                    <div>
                      <h3 className="font-display font-semibold text-[#161D1A] dark:text-white text-base leading-snug group-hover:text-[#3B82F6] transition-colors">
                        <Link href={`/apply/exam/${exam.slug}`}>{exam.name}</Link>
                      </h3>
                      <p className="text-xs text-[#7C8781] dark:text-slate-400 mt-1 flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{exam.conducting_authority}</span>
                      </p>
                    </div>

                    {/* Key Specifications Well */}
                    <div className="p-3.5 rounded-xl bg-[#F5F7F6] dark:bg-slate-800 space-y-2 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[#7C8781] text-[11px]">Qualification</span>
                        <span className="font-medium text-[#161D1A] dark:text-slate-200 truncate max-w-[170px] text-right">
                          {exam.qualification}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[#7C8781] text-[11px]">Age Limit</span>
                        <span className="font-medium text-[#161D1A] dark:text-slate-200">
                          {exam.age_limit}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[#E4E9E7] dark:border-slate-700">
                        <span className="text-[#7C8781] text-[11px]">Last Date</span>
                        <span className="font-mono font-semibold text-rose-600 dark:text-rose-400">
                          {exam.application_end_date
                            ? new Date(exam.application_end_date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
                            : "—"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[#7C8781] text-[11px]">Exam Date</span>
                        <span className="font-mono font-semibold text-[#3B82F6]">
                          {exam.exam_date_display || (exam.exam_date ? new Date(exam.exam_date).toLocaleDateString("en-IN") : "TBA")}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="pt-4 mt-4 border-t border-[#E4E9E7] dark:border-slate-800 space-y-2.5">
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => handleApplyClick(exam)}
                        className="h-9 px-3 rounded-xl bg-[#3B82F6] hover:bg-[#2563EB] text-white font-semibold text-xs shadow-cta transition-colors flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <span>Apply Now</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </button>

                      <Link
                        href={`/apply/exam/${exam.slug}`}
                        className="h-9 px-3 rounded-xl border border-[#E4E9E7] dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-[#F5F7F6] dark:hover:bg-slate-700 text-[#161D1A] dark:text-white font-medium text-xs transition-colors flex items-center justify-center gap-1"
                      >
                        <span>Exam Details</span>
                        <ChevronRight className="w-3.5 h-3.5 text-[#7C8781]" />
                      </Link>
                    </div>

                    <div className="flex items-center justify-between pt-0.5 text-[11px]">
                      <a
                        href={exam.official_notification_pdf}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#7C8781] hover:text-[#3B82F6]"
                      >
                        <FileText className="w-3 h-3" />
                        <span>Official PDF</span>
                      </a>

                      <button
                        type="button"
                        onClick={() => handleTrackApplication(exam)}
                        disabled={isSavedInTracker}
                        className={`inline-flex items-center gap-1 font-semibold cursor-pointer ${
                          isSavedInTracker
                            ? "text-green-600 dark:text-green-400 cursor-default"
                            : "text-[#3B82F6] hover:underline"
                        }`}
                      >
                        {isSavedInTracker ? (
                          <>
                            <Check className="w-3 h-3" />
                            <span>In My Tracker</span>
                          </>
                        ) : (
                          <>
                            <PlusCircle className="w-3 h-3" />
                            <span>Save exam</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 4. OUTGOING REDIRECT MODAL FOR APPLY NOW */}
      {activeRedirectExam && (
        <div className="fixed inset-0 z-50 bg-[#161D1A]/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-[1.125rem] max-w-lg w-full p-6 sm:p-7 border border-[#E4E9E7] dark:border-slate-800 shadow-2xl space-y-5">
            <div className="flex justify-between items-start">
              <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-[#3B82F6] flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <button
                type="button"
                onClick={() => setActiveRedirectExam(null)}
                className="p-1.5 rounded-xl text-[#7C8781] hover:text-[#161D1A] dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#3B82F6]">
                Official Application Portal
              </span>
              <h3 className="font-display text-lg font-semibold text-[#161D1A] dark:text-white mt-0.5">
                Proceeding to {activeRedirectExam.conducting_authority}
              </h3>
              <p className="text-xs text-[#7C8781] dark:text-slate-400 mt-1">
                You are being redirected to the official recruitment portal:
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-[#F5F7F6] dark:bg-slate-800 border border-[#E4E9E7] dark:border-slate-700 text-xs space-y-1">
              <div className="font-mono font-medium text-[#161D1A] dark:text-white truncate">
                {activeRedirectExam.official_application_url}
              </div>
              <div className="text-[11px] text-green-600 dark:text-green-400 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Official Commission Endpoint</span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-[11px] text-amber-800 dark:text-amber-300 leading-relaxed">
              <strong>Security Notice:</strong> ExamHub India never collects official passwords, OTPs, or application fee payments.
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <a
                href={activeRedirectExam.official_application_url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  handleTrackApplication(activeRedirectExam);
                  setActiveRedirectExam(null);
                }}
                className="flex-1 h-10 px-4 bg-[#3B82F6] hover:bg-[#2563EB] text-white font-semibold text-xs rounded-xl shadow-cta transition-colors flex items-center justify-center gap-2 text-center"
              >
                <span>Continue to Official Portal</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <button
                type="button"
                onClick={() => setActiveRedirectExam(null)}
                className="h-10 px-4 border border-[#E4E9E7] dark:border-slate-700 text-[#161D1A] dark:text-slate-300 font-medium text-xs rounded-xl hover:bg-[#F5F7F6] dark:hover:bg-slate-800 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
