"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  Building2, Calendar, Clock, ShieldCheck, CheckCircle2,
  AlertCircle, FileText, Download, ExternalLink, ChevronRight, ArrowLeft,
  Check, PlusCircle, AlertTriangle, X, BookOpen, Bookmark, BookmarkCheck,
  CalendarPlus, Info, GraduationCap, Lock, Hourglass
} from "lucide-react";
import { fetchApi } from "@/lib/api";
import { VerificationBadge } from "@/components/DesignSystem";

export default function SingleExamApplicationDetailPage() {
  const params = useParams();
  const slug = (params?.slug as string) || "";

  const [exam, setExam] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSavedInTracker, setIsSavedInTracker] = useState(false);
  const [showRedirectModal, setShowRedirectModal] = useState(false);

  useEffect(() => {
    if (slug) {
      loadExamDetails();
      checkIfSavedInTracker();
    }
  }, [slug]);

  async function loadExamDetails() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchApi(`/api/apply/exams/${slug}`);
      if (res && res.exam) {
        setExam(res.exam);
      } else {
        setError("Examination not found");
      }
    } catch (err: any) {
      setError(err.message || "Failed to load examination details");
    } finally {
      setLoading(false);
    }
  }

  async function checkIfSavedInTracker() {
    try {
      const res = await fetchApi("/api/student/applications");
      const list = res.applications || [];
      const match = list.find((a: any) => a.exam_slug === slug);
      if (match) {
        setIsSavedInTracker(true);
      }
    } catch (_) {}
  }

  const handleTrackApplication = async () => {
    if (!exam) return;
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
          notes: `Added from Exam Details Page. Last date: ${new Date(exam.application_end_date).toLocaleDateString()}`
        })
      });
      setIsSavedInTracker(true);
    } catch (err: any) {
      alert(err.message || "Failed to add to tracker");
    }
  };

  const handleApplyClick = () => {
    setShowRedirectModal(true);
    try {
      fetchApi(`/api/apply/exams/${slug}/click`, { method: "POST" });
    } catch (_) {}
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#EDF0EF] dark:bg-slate-950 flex flex-col items-center justify-center p-4 font-body">
        <div className="animate-spin rounded-full h-9 w-9 border-4 border-[#3B82F6] border-t-transparent mb-4" />
        <p className="text-[#7C8781] dark:text-slate-400 text-sm font-medium">Loading examination details...</p>
      </div>
    );
  }

  if (error || !exam) {
    return (
      <div className="min-h-screen bg-[#EDF0EF] dark:bg-slate-950 flex flex-col items-center justify-center p-4 font-body">
        <div className="max-w-md w-full bg-white dark:bg-slate-900 rounded-[1.125rem] p-8 border border-[#E4E9E7] dark:border-slate-800 text-center space-y-4 shadow-card">
          <AlertCircle className="w-11 h-11 text-rose-500 mx-auto" />
          <h2 className="font-display text-xl font-semibold text-[#161D1A] dark:text-slate-100">{error || "Examination Not Found"}</h2>
          <p className="text-xs text-[#7C8781] dark:text-slate-400 leading-relaxed">
            The examination you are looking for may be unavailable, expired, or removed from our directory.
          </p>
          <div className="flex items-center justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={loadExamDetails}
              className="h-10 px-4 rounded-xl border border-[#E4E9E7] dark:border-slate-700 bg-[#F5F7F6] dark:bg-slate-800 text-xs font-medium text-[#161D1A] dark:text-slate-200 hover:bg-[#EDF0EF] cursor-pointer"
            >
              Retry
            </button>
            <Link
              href="/apply"
              className="inline-flex h-10 items-center gap-2 px-4 bg-[#3B82F6] text-white rounded-xl text-xs font-semibold hover:bg-[#2563EB] transition-colors shadow-cta"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Browse Examinations</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const hasStartDate = Boolean(exam.application_start_date);
  const hasEndDate = Boolean(exam.application_end_date);
  const startDateObj = hasStartDate ? new Date(exam.application_start_date) : null;
  const endDateObj = hasEndDate ? new Date(exam.application_end_date) : null;
  const daysLeft = endDateObj
    ? Math.ceil((endDateObj.getTime() - new Date().getTime()) / (1000 * 3600 * 24))
    : 0;
  const isVerified = Boolean(exam.official_application_url || exam.official_notification_pdf);

  let sourceHostname = "official portal";
  try {
    if (exam.official_application_url) {
      sourceHostname = new URL(exam.official_application_url).hostname.replace(/^www\./, "");
    }
  } catch (_) {}

  return (
    <div className="min-h-screen bg-[#EDF0EF] dark:bg-slate-950 font-body text-[#161D1A] dark:text-slate-100 pb-20">
      <main className="mx-auto max-w-[1180px] px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* 1. STUDIO PAGE HEADER & BREADCRUMBS */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-medium text-[#7C8781] dark:text-slate-400">
              <Link href="/" className="hover:text-[#161D1A] dark:hover:text-white transition-colors">Home</Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <Link href="/apply" className="hover:text-[#161D1A] dark:hover:text-white transition-colors">Exams</Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-[#161D1A] dark:text-slate-200 truncate">{exam.authority_code || exam.name}</span>
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
              <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#161D1A] dark:text-white">
                {exam.name}
              </h1>
              <VerificationBadge verified={isVerified} label={isVerified ? "Verified" : "Needs checking"} />
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-[#7C8781] dark:text-slate-400">
              <span className="font-medium text-[#161D1A] dark:text-slate-200 flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-[#7C8781]" />
                {exam.conducting_authority}
              </span>
              {exam.exam_date_display && (
                <>
                  <span className="h-1 w-1 rounded-full bg-[#E4E9E7] dark:bg-slate-700" />
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs">
                    <Calendar className="w-3.5 h-3.5" />
                    {exam.exam_date_display}
                  </span>
                </>
              )}
              {exam.state_name && (
                <>
                  <span className="h-1 w-1 rounded-full bg-[#E4E9E7] dark:bg-slate-700" />
                  <span className="text-xs">{exam.state_name}</span>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleTrackApplication}
              disabled={isSavedInTracker}
              className={`inline-flex h-11 items-center gap-2 rounded-xl border px-4 text-sm font-medium transition-colors cursor-pointer ${
                isSavedInTracker
                  ? "border-[#3B82F6]/30 bg-[#3B82F6]/10 text-[#3B82F6] cursor-default"
                  : "border-[#E4E9E7] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#161D1A] dark:text-slate-100 hover:bg-[#F5F7F6] dark:hover:bg-slate-800 shadow-card"
              }`}
            >
              {isSavedInTracker ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4 text-[#7C8781]" />}
              <span>{isSavedInTracker ? "Saved in tracker" : "Save exam"}</span>
            </button>

            <button
              type="button"
              onClick={handleApplyClick}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#3B82F6] hover:bg-[#2563EB] px-4 text-sm font-semibold text-white shadow-cta transition-colors cursor-pointer"
            >
              <span>Apply on Official Portal</span>
              <ExternalLink className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 2. VERIFICATION BANNER */}
        <section className="rounded-[1.125rem] bg-white dark:bg-slate-900 border border-[#E4E9E7] dark:border-slate-800 p-5 shadow-card">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3.5">
              <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#F5F7F6] dark:bg-slate-800 text-[#161D1A] dark:text-white">
                <ShieldCheck className="w-5 h-5 text-[#3B82F6]" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-semibold text-[#161D1A] dark:text-white">
                    {isVerified ? "Official source linked" : "Verify details on authority site"}
                  </p>
                  {exam.authority_code && (
                    <span className="rounded-full bg-[#F5F7F6] dark:bg-slate-800 px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#7C8781]">
                      {exam.authority_code}
                    </span>
                  )}
                </div>
                <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[#7C8781] dark:text-slate-400">
                  ExamHub India is an independent student guide. Confirm final dates, fees, and shift schedules directly on {exam.conducting_authority}&apos;s official portal.
                </p>
              </div>
            </div>
            {exam.official_notification_pdf && (
              <a
                href={exam.official_notification_pdf}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 shrink-0 items-center gap-1.5 self-start sm:self-auto rounded-xl border border-[#E4E9E7] dark:border-slate-700 bg-[#F5F7F6] dark:bg-slate-800 px-3.5 text-xs font-semibold text-[#161D1A] dark:text-slate-100 hover:bg-[#EDF0EF] transition-colors"
              >
                <Download className="w-3.5 h-3.5 text-[#7C8781]" />
                <span>Notification PDF</span>
              </a>
            )}
          </div>
        </section>

        {/* 3. BODY GRID */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* LEFT 2 COLS */}
          <div className="space-y-5 lg:col-span-2">
            {/* Schedule Card */}
            <section className="rounded-[1.125rem] bg-white dark:bg-slate-900 border border-[#E4E9E7] dark:border-slate-800 p-6 shadow-card">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="grid h-9 w-9 place-items-center rounded-xl bg-[#F5F7F6] dark:bg-slate-800 text-[#161D1A] dark:text-white">
                    <Calendar className="w-4 h-4 text-[#3B82F6]" />
                  </div>
                  <h2 className="font-display text-lg font-semibold text-[#161D1A] dark:text-white">Schedule</h2>
                </div>
                <span className="rounded-full bg-[#F5F7F6] dark:bg-slate-800 px-2.5 py-1 text-[11px] font-medium text-[#7C8781]">
                  Key milestones
                </span>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="rounded-[1.125rem] bg-[#F5F7F6] dark:bg-slate-800 p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium uppercase tracking-wide text-[#7C8781]">Applications</p>
                    <span className="rounded-full bg-green-50 dark:bg-green-950/60 px-2 py-0.5 text-[11px] font-medium text-green-600 dark:text-green-400">
                      Window
                    </span>
                  </div>
                  <p className="mt-3 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#161D1A] dark:text-white tabular-nums">
                    {startDateObj ? startDateObj.toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "Notified"}
                  </p>
                  <p className="mt-0.5 text-xs text-[#7C8781]">
                    {startDateObj ? `Opened ${startDateObj.getFullYear()}` : "See official notice"}
                  </p>
                </div>

                <div className="rounded-[1.125rem] bg-[#F5F7F6] dark:bg-slate-800 p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium uppercase tracking-wide text-[#7C8781]">Exam Date</p>
                    <span className="rounded-full bg-[#3B82F6]/10 px-2 py-0.5 text-[11px] font-medium text-[#3B82F6]">
                      Scheduled
                    </span>
                  </div>
                  <p className="mt-3 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#161D1A] dark:text-white tabular-nums">
                    {exam.exam_date_display || (exam.exam_date ? new Date(exam.exam_date).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "TBA")}
                  </p>
                  <p className="mt-0.5 text-xs text-[#7C8781]">Official exam schedule</p>
                </div>
              </div>

              <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#E4E9E7] dark:border-slate-700 px-4 py-3">
                <Info className="w-4 h-4 text-[#7C8781] shrink-0 mt-0.5" />
                <p className="text-xs text-[#7C8781] leading-relaxed">
                  Reporting times, exam city slips, and shift timings are released on your admit card by {exam.conducting_authority}.
                </p>
              </div>
            </section>

            {/* Eligibility + Application Deadline */}
            <div className="grid gap-5 sm:grid-cols-2">
              <section className="rounded-[1.125rem] bg-white dark:bg-slate-900 border border-[#E4E9E7] dark:border-slate-800 p-6 shadow-card flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3">
                    <div className="grid h-9 w-9 place-items-center rounded-xl bg-[#F5F7F6] dark:bg-slate-800 text-[#161D1A] dark:text-white">
                      <GraduationCap className="w-4 h-4 text-[#3B82F6]" />
                    </div>
                    <h2 className="font-display text-lg font-semibold text-[#161D1A] dark:text-white">Eligibility</h2>
                  </div>
                  <p className="mt-4 text-sm font-medium leading-relaxed text-[#161D1A] dark:text-slate-100">
                    {exam.qualification}
                  </p>
                  {exam.eligibility && (
                    <p className="mt-1.5 text-xs leading-relaxed text-[#7C8781] dark:text-slate-400">
                      {exam.eligibility}
                    </p>
                  )}
                </div>

                <div className="mt-4 rounded-xl bg-[#F5F7F6] dark:bg-slate-800 px-4 py-3 space-y-1">
                  <p className="text-xs text-[#7C8781]">Age Limit</p>
                  <p className="font-display text-lg font-bold tracking-tight text-[#161D1A] dark:text-white tabular-nums">
                    {exam.age_limit || "As per notification"}
                  </p>
                  {exam.age_relaxation && (
                    <p className="text-[11px] text-[#7C8781] leading-snug pt-0.5">{exam.age_relaxation}</p>
                  )}
                </div>
              </section>

              <section className="rounded-[1.125rem] bg-white dark:bg-slate-900 border border-[#E4E9E7] dark:border-slate-800 p-6 shadow-card flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3">
                    <div className="grid h-9 w-9 place-items-center rounded-xl bg-[#F5F7F6] dark:bg-slate-800 text-[#161D1A] dark:text-white">
                      <Clock className="w-4 h-4 text-[#3B82F6]" />
                    </div>
                    <h2 className="font-display text-lg font-semibold text-[#161D1A] dark:text-white">Application deadline</h2>
                  </div>
                  <p className="mt-4 font-display text-2xl font-bold tracking-tight text-[#161D1A] dark:text-white tabular-nums">
                    {endDateObj ? endDateObj.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "See official notice"}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#7C8781] dark:text-slate-400">
                    Submit on the conducting body portal before the cut-off time.
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {daysLeft > 0 ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 dark:bg-green-950/60 px-2.5 py-1 text-[11px] font-medium text-green-600 dark:text-green-400">
                        <CheckCircle2 className="w-3 h-3" />
                        {daysLeft} days left
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 dark:bg-red-950/60 px-2.5 py-1 text-[11px] font-medium text-red-600 dark:text-red-400">
                        <Lock className="w-3 h-3" />
                        Closed
                      </span>
                    )}
                    {exam.vacancies && (
                      <span className="inline-flex items-center rounded-full bg-[#F5F7F6] dark:bg-slate-800 px-2.5 py-1 text-[11px] font-medium text-[#161D1A] dark:text-slate-200">
                        Vacancies: {exam.vacancies}
                      </span>
                    )}
                  </div>
                </div>
              </section>
            </div>

            {/* Admit Card */}
            <section className="rounded-[1.125rem] bg-white dark:bg-slate-900 border border-[#E4E9E7] dark:border-slate-800 p-6 shadow-card">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="grid h-9 w-9 place-items-center rounded-xl bg-[#F5F7F6] dark:bg-slate-800 text-[#161D1A] dark:text-white">
                    <FileText className="w-4 h-4 text-[#3B82F6]" />
                  </div>
                  <h2 className="font-display text-lg font-semibold text-[#161D1A] dark:text-white">Admit card</h2>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F4C542]/20 px-2.5 py-1 text-[11px] font-medium text-[#8a6a12] dark:text-[#F4C542]">
                  <Hourglass className="w-3 h-3" />
                  Expected
                </span>
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-center">
                <p className="text-sm leading-relaxed text-[#7C8781] dark:text-slate-300">
                  Release window: <span className="font-semibold text-[#161D1A] dark:text-white">{exam.admit_card_date || "To be notified"}</span>. Download directly from {exam.conducting_authority} using your registration credentials.
                </p>
                <div className="rounded-xl bg-[#F5F7F6] dark:bg-slate-800 px-4 py-3 text-center">
                  <p className="text-[11px] uppercase tracking-wide text-[#7C8781]">Release</p>
                  <p className="mt-0.5 font-display text-base font-bold tracking-tight text-[#161D1A] dark:text-white tabular-nums">
                    {exam.admit_card_date || "TBA"}
                  </p>
                </div>
              </div>
            </section>

            {/* Fees, Documents & Selection Process */}
            <section className="rounded-[1.125rem] bg-white dark:bg-slate-900 border border-[#E4E9E7] dark:border-slate-800 p-6 shadow-card space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-3">
                  <h2 className="font-display text-base font-semibold text-[#161D1A] dark:text-white">
                    Application Fee &amp; Documents
                  </h2>
                  <div className="rounded-xl bg-[#F5F7F6] dark:bg-slate-800 p-3.5 text-xs space-y-1.5">
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-[#7C8781] block">
                      Official Fee (Paid on Official Site)
                    </span>
                    <p className="font-semibold text-[#161D1A] dark:text-white text-sm">{exam.application_fee || "See notification"}</p>
                    <p className="text-[11px] text-[#7C8781] leading-relaxed">
                      ExamHub India never charges fees or collects card/UPI/banking credentials.
                    </p>
                  </div>
                  {(exam.required_documents || []).length > 0 && (
                    <ul className="space-y-1.5">
                      {(exam.required_documents || []).map((doc: string, idx: number) => (
                        <li key={idx} className="flex items-start gap-2 text-xs text-[#7C8781] dark:text-slate-300">
                          <Check className="w-3.5 h-3.5 text-green-600 shrink-0 mt-0.5" />
                          <span>{doc}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="space-y-3">
                  <h2 className="font-display text-base font-semibold text-[#161D1A] dark:text-white flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-[#3B82F6]" />
                    <span>Selection Process &amp; Syllabus</span>
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {(exam.selection_process || []).map((step: string, idx: number) => (
                      <span
                        key={idx}
                        className="px-3 py-1.5 rounded-xl bg-[#F5F7F6] dark:bg-slate-800 text-[#161D1A] dark:text-slate-200 text-xs font-medium border border-[#E4E9E7] dark:border-slate-700"
                      >
                        {idx + 1}. {step}
                      </span>
                    ))}
                  </div>
                  {exam.syllabus_summary && (
                    <p className="text-xs text-[#7C8781] dark:text-slate-300 leading-relaxed bg-[#F5F7F6] dark:bg-slate-800 p-3.5 rounded-xl">
                      {exam.syllabus_summary}
                    </p>
                  )}
                </div>
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN */}
          <div className="space-y-5">
            {/* Official source */}
            <section className="rounded-[1.125rem] bg-white dark:bg-slate-900 border border-[#E4E9E7] dark:border-slate-800 p-6 shadow-card">
              <div className="flex items-center gap-3">
                <div className="grid h-9 w-9 place-items-center rounded-xl bg-[#F5F7F6] dark:bg-slate-800 text-[#161D1A] dark:text-white">
                  <ExternalLink className="w-4 h-4 text-[#3B82F6]" />
                </div>
                <h2 className="font-display text-lg font-semibold text-[#161D1A] dark:text-white">Official source</h2>
              </div>

              {exam.official_application_url && (
                <a
                  href={exam.official_application_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-[#F5F7F6] dark:bg-slate-800 px-4 py-3.5 transition-colors hover:bg-[#EDF0EF] dark:hover:bg-slate-700"
                >
                  <div className="min-w-0">
                    <p className="truncate font-mono text-xs font-semibold text-[#161D1A] dark:text-white">{sourceHostname}</p>
                    <p className="truncate text-xs text-[#7C8781] mt-0.5">{exam.name}</p>
                  </div>
                  <ExternalLink className="w-4 h-4 text-[#7C8781] shrink-0" />
                </a>
              )}

              <button
                type="button"
                onClick={handleApplyClick}
                className="mt-3 flex w-full h-11 items-center justify-center gap-2 rounded-xl bg-[#161D1A] dark:bg-white px-4 text-sm font-medium text-white dark:text-[#161D1A] transition-opacity hover:opacity-90 cursor-pointer"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Open official source</span>
              </button>

              <p className="mt-3 text-xs leading-relaxed text-[#7C8781] dark:text-slate-400">
                Opens the official {exam.conducting_authority} portal. ExamHub India does not host admit cards or accept applications.
              </p>
            </section>

            {/* Keep track */}
            <section className="rounded-[1.125rem] bg-white dark:bg-slate-900 border border-[#E4E9E7] dark:border-slate-800 p-6 shadow-card">
              <h2 className="font-display text-lg font-semibold text-[#161D1A] dark:text-white">Keep track</h2>
              <div className="mt-4 space-y-2.5">
                <button
                  type="button"
                  onClick={handleTrackApplication}
                  disabled={isSavedInTracker}
                  className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition-colors cursor-pointer ${
                    isSavedInTracker
                      ? "border-[#3B82F6]/30 bg-[#3B82F6]/10 cursor-default"
                      : "border-[#E4E9E7] dark:border-slate-700 bg-[#F5F7F6] dark:bg-slate-800 hover:bg-[#EDF0EF] dark:hover:bg-slate-700"
                  }`}
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-blue-50 dark:bg-blue-950/60 text-[#3B82F6]">
                    {isSavedInTracker ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-[#161D1A] dark:text-white">
                      {isSavedInTracker ? "Saved in tracker" : "Save exam"}
                    </span>
                    <span className="block text-xs text-[#7C8781]">Track application progress in your dashboard</span>
                  </span>
                </button>

                <Link
                  href="/student/calendar"
                  className="flex w-full items-center gap-3 rounded-xl border border-[#E4E9E7] dark:border-slate-700 bg-[#F5F7F6] dark:bg-slate-800 px-4 py-3 text-left transition-colors hover:bg-[#EDF0EF] dark:hover:bg-slate-700"
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-violet-50 dark:bg-violet-950/60 text-violet-500">
                    <CalendarPlus className="w-4 h-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-[#161D1A] dark:text-white">Open deadline calendar</span>
                    <span className="block text-xs text-[#7C8781]">View exam schedule and admit card dates</span>
                  </span>
                </Link>
              </div>
            </section>

            {/* Key dates list */}
            <section className="rounded-[1.125rem] bg-white dark:bg-slate-900 border border-[#E4E9E7] dark:border-slate-800 p-6 shadow-card">
              <h2 className="font-display text-lg font-semibold text-[#161D1A] dark:text-white">Key dates</h2>
              <div className="mt-4 space-y-3 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="h-2 w-2 rounded-full bg-blue-500" />
                    <span className="text-[#161D1A] dark:text-slate-200">Last date to apply</span>
                  </div>
                  <span className="font-mono text-xs tabular-nums text-[#7C8781]">
                    {endDateObj ? endDateObj.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="h-2 w-2 rounded-full bg-[#F4C542]" />
                    <span className="text-[#161D1A] dark:text-slate-200">Admit card</span>
                  </div>
                  <span className="font-mono text-xs tabular-nums text-[#7C8781]">{exam.admit_card_date || "TBA"}</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="h-2 w-2 rounded-full bg-green-500" />
                    <span className="text-[#161D1A] dark:text-slate-200">Examination</span>
                  </div>
                  <span className="font-mono text-xs tabular-nums text-[#7C8781]">
                    {exam.exam_date_display || (exam.exam_date ? new Date(exam.exam_date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "TBA")}
                  </span>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>

      {/* OUTGOING OFFICIAL REDIRECT MODAL */}
      {showRedirectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#161D1A]/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 rounded-[1.125rem] max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-[#E4E9E7] dark:border-slate-800 relative space-y-5">
            <button
              type="button"
              onClick={() => setShowRedirectModal(false)}
              className="absolute top-5 right-5 p-2 rounded-xl hover:bg-[#F5F7F6] dark:hover:bg-slate-800 text-[#7C8781] hover:text-[#161D1A] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200/60 dark:border-blue-800 flex items-center justify-center text-[#3B82F6]">
              <ShieldCheck className="w-5 h-5" />
            </div>

            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#3B82F6]">
                Official Commission Portal Notice
              </span>
              <h3 className="font-display text-xl font-semibold text-[#161D1A] dark:text-white mt-1">
                Proceeding to {exam.conducting_authority}
              </h3>
            </div>

            <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-xs text-amber-900 dark:text-amber-200 space-y-2">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <p className="font-semibold">Security &amp; Independent Guide Notice</p>
              </div>
              <ul className="list-disc pl-5 space-y-1 text-[#161D1A]/80 dark:text-slate-300">
                <li>ExamHub India never collects official application fees or passwords.</li>
                <li>Verify the destination URL ends with <strong>.gov.in</strong>, <strong>.nic.in</strong>, or an authorized commission domain.</li>
              </ul>
            </div>

            <div className="p-3 bg-[#F5F7F6] dark:bg-slate-800 rounded-xl text-xs font-mono break-all text-[#7C8781] dark:text-slate-300 border border-[#E4E9E7] dark:border-slate-700">
              {exam.official_application_url}
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setShowRedirectModal(false)}
                className="h-10 px-4 rounded-xl border border-[#E4E9E7] dark:border-slate-700 text-xs font-medium text-[#161D1A] dark:text-slate-300 hover:bg-[#F5F7F6] cursor-pointer"
              >
                Cancel
              </button>
              <a
                href={exam.official_application_url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setShowRedirectModal(false)}
                className="inline-flex h-10 items-center gap-2 px-5 bg-[#3B82F6] hover:bg-[#2563EB] text-white rounded-xl text-xs font-semibold shadow-cta transition-colors"
              >
                <span>Continue to Official Portal</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
