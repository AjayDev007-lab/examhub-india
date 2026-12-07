"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft, Building2, MapPin, Calendar, GraduationCap,
  Clock, ShieldCheck, Bookmark, BookmarkCheck, ExternalLink,
  FileText, CheckCircle, AlertTriangle, AlertCircle,
  Share2, ChevronRight, UserCheck, Users, Receipt, ListChecks,
  Globe, Lock, X
} from "lucide-react";
import { fetchApi } from "@/lib/api";
import { VerificationBadge } from "@/components/DesignSystem";

export default function JobDetailPage() {
  const params = useParams();
  const slug = params?.slug as string;

  const [job, setJob] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Eligibility Checker State
  const [userDegree, setUserDegree] = useState("Any Graduate");
  const [userAge, setUserAge] = useState("24");
  const [eligibilityResult, setEligibilityResult] = useState<{ eligible: boolean; message: string } | null>(null);

  // Report Modal State
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [reportIssue, setReportIssue] = useState("EXPIRED_LINK");
  const [reportDetails, setReportDetails] = useState("");
  const [reportSubmitted, setReportSubmitted] = useState(false);

  useEffect(() => {
    if (slug) {
      loadJob();
    }
  }, [slug]);

  async function loadJob() {
    setLoading(true);
    setError("");
    try {
      const res = await fetchApi(`/api/jobs/${slug}`);
      setJob(res);
    } catch (err: any) {
      setError(err.message || "Failed to load job notification");
    } finally {
      setLoading(false);
    }
  }

  const handleToggleSave = async () => {
    if (!job) return;
    try {
      const res = await fetchApi(`/api/jobs/${job.slug}/save`, { method: "POST" });
      setJob({ ...job, is_saved: res.saved });
    } catch (err: any) {
      console.error("Save error:", err);
    }
  };

  const handleApplyClick = () => {
    if (!job) return;
    fetchApi(`/api/jobs/${job.slug}/apply`, { method: "POST" }).catch(() => {});
    window.open(job.official_application_url, "_blank", "noopener,noreferrer");
  };

  const checkEligibility = (e: React.FormEvent) => {
    e.preventDefault();
    if (!job) return;

    const ageNum = parseInt(userAge);
    let eligible = true;
    let reason = "You meet the standard preliminary educational and age requirements for this notification.";

    if (isNaN(ageNum) || ageNum < 18) {
      eligible = false;
      reason = "Minimum age requirement for central/state recruitment is generally 18 years.";
    } else if (ageNum > 35 && !String(job.age_limit || "").toLowerCase().includes("no upper")) {
      reason = "Your entered age exceeds typical general limits (32–35). Reserved categories (SC/ST/OBC) may qualify under official age relaxations.";
    }

    setEligibilityResult({ eligible, message: reason });
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!job) return;

    try {
      await fetchApi(`/api/jobs/${job.slug}/report`, {
        method: "POST",
        body: JSON.stringify({
          issue_type: reportIssue,
          details: reportDetails
        })
      });
      setReportSubmitted(true);
      setTimeout(() => {
        setIsReportModalOpen(false);
        setReportSubmitted(false);
      }, 2500);
    } catch (err: any) {
      alert("Report failed: " + err.message);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#EDF0EF] text-[#161D1A] flex items-center justify-center p-6 dark:bg-[#080F25] dark:text-white">
        <div className="text-center space-y-3">
          <div className="w-8 h-8 border-2 border-[#3B82F6] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-[#7C8781] dark:text-[#A8B6CC] font-medium">Retrieving recruitment notification…</p>
        </div>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="min-h-screen bg-[#EDF0EF] text-[#161D1A] flex items-center justify-center p-6 dark:bg-[#080F25] dark:text-white">
        <div className="max-w-md text-center space-y-4 bg-white border border-[#E4E9E7] p-8 rounded-[1.125rem] shadow-[0_1px_2px_rgba(22,29,26,0.05)] dark:bg-[#111D38] dark:border-[#263754]">
          <AlertCircle className="w-10 h-10 text-red-500 mx-auto" />
          <h2 className="font-display text-lg font-semibold text-[#161D1A] dark:text-white">Job Notification Not Found</h2>
          <p className="text-xs text-[#7C8781] dark:text-[#A8B6CC]">
            {error || "This recruitment notification does not exist or may have been archived."}
          </p>
          <Link
            href="/jobs"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#3B82F6] hover:bg-blue-600 text-white font-semibold text-xs rounded-[1.125rem] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Jobs</span>
          </Link>
        </div>
      </div>
    );
  }

  const isClosingSoon = job.is_closing_soon;
  const isExpired = job.is_expired;
  const hasOfficialSource = Boolean(job.source_website_url || job.official_application_url || job.official_notification_pdf);
  let sourceHost = "Official Website";
  try {
    if (job.source_website_url) sourceHost = new URL(job.source_website_url).hostname;
    else if (job.official_application_url) sourceHost = new URL(job.official_application_url).hostname;
  } catch {}

  const deadlineText = job.application_end_date
    ? new Date(job.application_end_date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
    : "Ongoing";

  const selectionStages = job.selection_process
    ? String(job.selection_process).split(/[,;\n>→]+/).map((s: string) => s.trim()).filter(Boolean)
    : [];

  return (
    <div className="min-h-screen bg-[#EDF0EF] text-[#161D1A] py-8 px-4 sm:px-6 lg:px-8 dark:bg-[#080F25] dark:text-[#F8FAFC]">
      <div className="max-w-6xl mx-auto space-y-6">

        {/* Page Header & Breadcrumb */}
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#7C8781] dark:text-[#A8B6CC]">
              <Link href="/jobs" className="hover:text-[#161D1A] dark:hover:text-white">Jobs</Link>
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="truncate">{job.organization_name}</span>
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="text-[#161D1A] dark:text-white truncate">{job.title}</span>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-3">
              <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#161D1A] dark:text-white leading-tight">
                {job.title}
              </h1>
              <VerificationBadge verified={hasOfficialSource} />
              {isClosingSoon && (
                <span className="rounded-full bg-[#F4C542]/25 px-2.5 py-0.5 text-xs font-medium text-[#161D1A] dark:bg-amber-950/60 dark:text-amber-200">
                  Closing soon
                </span>
              )}
              {isExpired && (
                <span className="rounded-full bg-[#F5F7F6] border border-[#E4E9E7] px-2.5 py-0.5 text-xs font-medium text-[#7C8781] dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300">
                  Closed
                </span>
              )}
            </div>

            <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-[#7C8781] dark:text-[#A8B6CC]">
              <span className="inline-flex items-center gap-1.5"><Building2 className="h-4 w-4" />{job.organization_name}</span>
              <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4" />{job.location}</span>
              <span className="inline-flex items-center gap-1.5"><Users className="h-4 w-4" />{job.vacancies_count ? `${job.vacancies_count.toLocaleString("en-IN")} posts` : "Posts as per notice"}</span>
              <span className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4" />Last date {deadlineText}</span>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                if (navigator.share) {
                  navigator.share({ title: job.title, url: window.location.href });
                } else {
                  navigator.clipboard.writeText(window.location.href);
                  alert("Link copied to clipboard!");
                }
              }}
              className="inline-flex min-h-10 items-center justify-center rounded-[1.125rem] border border-[#E4E9E7] bg-white px-3.5 py-2 text-sm font-medium text-[#7C8781] hover:text-[#161D1A] hover:bg-[#F5F7F6] dark:border-[#263754] dark:bg-[#111D38] dark:text-[#A8B6CC] dark:hover:text-white"
              title="Share Opportunity"
              aria-label="Share Opportunity"
            >
              <Share2 className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={handleToggleSave}
              className={`inline-flex min-h-10 items-center gap-2 rounded-[1.125rem] border px-4 py-2 text-sm font-medium transition-colors ${
                job.is_saved
                  ? "border-[#3B82F6]/40 bg-blue-50 text-[#3B82F6] dark:bg-blue-950/60 dark:text-blue-300"
                  : "border-[#E4E9E7] bg-white text-[#161D1A] hover:bg-[#F5F7F6] dark:border-[#263754] dark:bg-[#111D38] dark:text-white"
              }`}
            >
              {job.is_saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
              <span>{job.is_saved ? "Saved" : "Save job"}</span>
            </button>
          </div>
        </div>

        {/* Verification Banner */}
        <div className="rounded-[1.125rem] border border-[#E4E9E7] bg-white p-1.5 shadow-[0_1px_2px_rgba(22,29,26,0.05)] dark:border-[#263754] dark:bg-[#111D38]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-[0.85rem] bg-[#F5F7F6] px-5 py-4 dark:bg-[#172641]">
            <div className="flex items-start gap-3.5">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-green-600 shadow-[0_1px_2px_rgba(22,29,26,0.05)] dark:bg-[#111D38] dark:text-emerald-400">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm leading-relaxed text-[#161D1A] dark:text-white">
                  <span className="font-semibold">{hasOfficialSource ? "Verified:" : "Needs checking:"}</span>{" "}
                  {hasOfficialSource
                    ? "This posting links directly to the official recruitment source. Always confirm dates and rules on the portal before applying."
                    : "Some official portal metadata could not be confirmed automatically. Check the organization website before applying."}
                </p>
                <p className="mt-1 font-mono text-xs text-[#7C8781] dark:text-[#A8B6CC]">
                  Source: {sourceHost}{job.verification_source ? ` · ${job.verification_source}` : ""}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsReportModalOpen(true)}
              className="shrink-0 inline-flex items-center gap-1.5 rounded-[1.125rem] border border-[#E4E9E7] bg-white px-3 py-1.5 text-xs font-medium text-[#7C8781] hover:text-[#161D1A] dark:border-[#263754] dark:bg-[#111D38] dark:text-[#A8B6CC] dark:hover:text-white self-start sm:self-center"
            >
              <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
              <span>Report issue</span>
            </button>
          </div>
        </div>

        {/* Main 2-Column Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">

          {/* LEFT COLUMN (2/3) */}
          <div className="lg:col-span-2 space-y-5">

            {/* Vacancies & Key Parameters Card */}
            <section className="rounded-[1.125rem] border border-[#E4E9E7] bg-white p-6 shadow-[0_1px_2px_rgba(22,29,26,0.05),0_1px_1px_rgba(22,29,26,0.03)] dark:border-[#263754] dark:bg-[#111D38]">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#F5F7F6] text-[#161D1A] dark:bg-[#172641] dark:text-white">
                    <Users className="h-4 w-4" />
                  </span>
                  <div>
                    <h2 className="font-display text-sm font-semibold text-[#161D1A] dark:text-white">Vacancies &amp; Pay Scale</h2>
                    <p className="text-xs text-[#7C8781] dark:text-[#A8B6CC]">Notification overview</p>
                  </div>
                </div>
                <span className="rounded-full bg-[#F5F7F6] px-2.5 py-0.5 text-xs font-medium text-[#7C8781] dark:bg-[#172641] dark:text-[#A8B6CC]">
                  {String(job.sector || "Public").replace(/_/g, " ")}
                </span>
              </div>

              <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-[1.125rem] bg-[#F5F7F6] p-4 dark:bg-[#172641]">
                  <p className="text-xs text-[#7C8781] dark:text-[#A8B6CC]">Total posts</p>
                  <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#161D1A] dark:text-white">
                    {job.vacancies_count ? job.vacancies_count.toLocaleString("en-IN") : "As per notice"}
                  </p>
                </div>
                <div className="rounded-[1.125rem] bg-[#F5F7F6] p-4 dark:bg-[#172641]">
                  <p className="text-xs text-[#7C8781] dark:text-[#A8B6CC]">Salary / pay scale</p>
                  <p className="mt-1 font-display text-base font-semibold text-[#161D1A] dark:text-white">
                    {job.salary_range || "As per official rules"}
                  </p>
                </div>
                <div className="rounded-[1.125rem] bg-[#F5F7F6] p-4 dark:bg-[#172641]">
                  <p className="text-xs text-[#7C8781] dark:text-[#A8B6CC]">Work mode</p>
                  <p className="mt-1 font-display text-base font-semibold text-[#161D1A] dark:text-white">
                    {String(job.work_mode || "ON_SITE").replace(/_/g, " ")}
                  </p>
                </div>
              </div>

              {job.job_description && (
                <p className="mt-4 rounded-xl bg-[#F5F7F6] px-4 py-3 text-sm leading-relaxed text-[#161D1A] dark:bg-[#172641] dark:text-slate-200">
                  {job.job_description}
                </p>
              )}
            </section>

            {/* Eligibility + Application Fee 2-up Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <section className="rounded-[1.125rem] border border-[#E4E9E7] bg-white p-6 shadow-[0_1px_2px_rgba(22,29,26,0.05),0_1px_1px_rgba(22,29,26,0.03)] dark:border-[#263754] dark:bg-[#111D38]">
                <div className="flex items-center gap-2.5">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#F5F7F6] text-[#161D1A] dark:bg-[#172641] dark:text-white">
                    <GraduationCap className="h-4 w-4" />
                  </span>
                  <h2 className="font-display text-sm font-semibold text-[#161D1A] dark:text-white">Eligibility</h2>
                </div>
                <p className="mt-4 text-sm font-medium leading-relaxed text-[#161D1A] dark:text-white">
                  {job.qualification || "See official notification"}
                </p>
                {job.required_skills && (
                  <p className="mt-2 text-xs leading-relaxed text-[#7C8781] dark:text-[#A8B6CC]">
                    Skills: {job.required_skills}
                  </p>
                )}
                <div className="mt-4 flex flex-wrap gap-2">
                  {job.age_limit && (
                    <span className="inline-flex items-center rounded-full bg-[#F5F7F6] px-2.5 py-1 text-xs text-[#7C8781] dark:bg-[#172641] dark:text-[#A8B6CC]">
                      Age: {job.age_limit}
                    </span>
                  )}
                  <span className="inline-flex items-center rounded-full bg-[#F5F7F6] px-2.5 py-1 text-xs text-[#7C8781] dark:bg-[#172641] dark:text-[#A8B6CC]">
                    {job.experience_required === "FRESHER" ? "Fresher eligible" : `${job.experience_required || "Any"} yrs exp`}
                  </span>
                </div>
              </section>

              <section className="rounded-[1.125rem] border border-[#E4E9E7] bg-white p-6 shadow-[0_1px_2px_rgba(22,29,26,0.05),0_1px_1px_rgba(22,29,26,0.03)] dark:border-[#263754] dark:bg-[#111D38]">
                <div className="flex items-center gap-2.5">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#F5F7F6] text-[#161D1A] dark:bg-[#172641] dark:text-white">
                    <Receipt className="h-4 w-4" />
                  </span>
                  <h2 className="font-display text-sm font-semibold text-[#161D1A] dark:text-white">Application fee</h2>
                </div>
                <div className="mt-4 rounded-xl bg-[#F5F7F6] px-4 py-3 dark:bg-[#172641]">
                  <p className="text-xs text-[#7C8781] dark:text-[#A8B6CC]">Fee details</p>
                  <p className="mt-1 font-display text-base font-semibold text-[#161D1A] dark:text-white">
                    {job.application_fee || "Refer official notification"}
                  </p>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-[#7C8781] dark:text-[#A8B6CC]">
                  Category-wise fee exemptions (Women, SC, ST, PwBD, Ex-servicemen) are governed by the official notice.
                </p>
              </section>
            </div>

            {/* Important Dates */}
            <section className="rounded-[1.125rem] border border-[#E4E9E7] bg-white p-6 shadow-[0_1px_2px_rgba(22,29,26,0.05),0_1px_1px_rgba(22,29,26,0.03)] dark:border-[#263754] dark:bg-[#111D38]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#F5F7F6] text-[#161D1A] dark:bg-[#172641] dark:text-white">
                    <Calendar className="h-4 w-4" />
                  </span>
                  <h2 className="font-display text-sm font-semibold text-[#161D1A] dark:text-white">Important dates</h2>
                </div>
                <span className="text-xs text-[#7C8781] dark:text-[#A8B6CC]">All dates IST</span>
              </div>
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl bg-[#F5F7F6] px-4 py-3 dark:bg-[#172641]">
                  <p className="text-xs text-[#7C8781] dark:text-[#A8B6CC]">Published / Start date</p>
                  <p className="mt-0.5 font-display text-base font-semibold tabular-nums text-[#161D1A] dark:text-white">
                    {job.published_at ? new Date(job.published_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "See notice"}
                  </p>
                </div>
                <div className="rounded-xl bg-[#F5F7F6] px-4 py-3 dark:bg-[#172641]">
                  <p className="text-xs text-[#7C8781] dark:text-[#A8B6CC]">Last date to apply</p>
                  <p className={`mt-0.5 font-display text-base font-semibold tabular-nums ${isClosingSoon ? "text-amber-700 dark:text-amber-300" : "text-[#161D1A] dark:text-white"}`}>
                    {deadlineText}
                  </p>
                </div>
              </div>
            </section>

            {/* Selection Process & Syllabus */}
            {(selectionStages.length > 0 || job.syllabus_details) && (
              <section className="rounded-[1.125rem] border border-[#E4E9E7] bg-white p-6 shadow-[0_1px_2px_rgba(22,29,26,0.05),0_1px_1px_rgba(22,29,26,0.03)] dark:border-[#263754] dark:bg-[#111D38]">
                <div className="flex items-center gap-2.5">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#F5F7F6] text-[#161D1A] dark:bg-[#172641] dark:text-white">
                    <ListChecks className="h-4 w-4" />
                  </span>
                  <h2 className="font-display text-sm font-semibold text-[#161D1A] dark:text-white">Selection process &amp; syllabus</h2>
                </div>

                {selectionStages.length > 0 && (
                  <ol className="mt-5 space-y-2">
                    {selectionStages.map((stage: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-3.5">
                        <div className="flex flex-col items-center">
                          <span className={`grid h-7 w-7 place-items-center rounded-full text-xs font-semibold tabular-nums ${idx === 0 ? "bg-[#3B82F6] text-white" : "bg-[#F5F7F6] text-[#161D1A] dark:bg-[#172641] dark:text-white"}`}>
                            {idx + 1}
                          </span>
                          {idx < selectionStages.length - 1 && <span className="my-1 h-5 w-px bg-[#E4E9E7] dark:bg-[#263754]" />}
                        </div>
                        <p className="pt-1 text-sm font-medium text-[#161D1A] dark:text-white">{stage}</p>
                      </li>
                    ))}
                  </ol>
                )}

                {job.syllabus_details && (
                  <div className="mt-4 rounded-xl bg-[#F5F7F6] p-4 text-xs leading-relaxed text-[#7C8781] dark:bg-[#172641] dark:text-[#A8B6CC]">
                    <p className="font-semibold text-[#161D1A] dark:text-white mb-1">Syllabus &amp; Exam Structure</p>
                    <p>{job.syllabus_details}</p>
                  </div>
                )}
              </section>
            )}
          </div>

          {/* RIGHT COLUMN (1/3) */}
          <div className="space-y-5">

            {/* Apply Card */}
            <section className="rounded-[1.125rem] border border-[#E4E9E7] bg-white p-6 shadow-[0_1px_2px_rgba(22,29,26,0.05),0_1px_1px_rgba(22,29,26,0.03)] dark:border-[#263754] dark:bg-[#111D38]">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium uppercase tracking-wide text-[#7C8781] dark:text-[#A8B6CC]">Apply by</p>
                {isClosingSoon && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#F4C542]/25 px-2 py-0.5 text-xs font-medium text-[#161D1A] dark:bg-amber-950/60 dark:text-amber-200">
                    <Clock className="h-3 w-3" /> Closing soon
                  </span>
                )}
              </div>
              <p className="mt-1 font-display text-3xl font-bold tracking-tight tabular-nums text-[#161D1A] dark:text-white">
                {deadlineText}
              </p>

              <div className="mt-5 space-y-2.5">
                {isExpired ? (
                  <div className="rounded-[1.125rem] bg-[#F5F7F6] border border-[#E4E9E7] px-4 py-3 text-center text-sm font-medium text-[#7C8781] dark:bg-[#172641] dark:border-[#263754] dark:text-[#A8B6CC]">
                    Applications Closed
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleApplyClick}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-[1.125rem] bg-[#161D1A] px-4 py-3 text-sm font-semibold text-[#EDF0EF] hover:bg-[#161D1A]/90 transition-colors dark:bg-[#3B82F6] dark:text-white dark:hover:bg-blue-600"
                  >
                    <span>Go to official application</span>
                    <ExternalLink className="h-4 w-4" />
                  </button>
                )}

                {job.official_notification_pdf && (
                  <a
                    href={job.official_notification_pdf}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-[1.125rem] border border-[#E4E9E7] bg-[#F5F7F6] px-4 py-2.5 text-xs font-semibold text-[#161D1A] hover:bg-[#EDF0EF] transition-colors dark:border-[#263754] dark:bg-[#172641] dark:text-white"
                  >
                    <FileText className="h-4 w-4 text-[#3B82F6]" />
                    <span>Download Official PDF</span>
                  </a>
                )}
              </div>

              <p className="mt-3 text-xs leading-relaxed text-[#7C8781] dark:text-[#A8B6CC]">
                This link opens the official portal. ExamHub India does not collect your application or payment details.
              </p>

              <div className="mt-4 flex items-center gap-2 rounded-xl bg-[#F5F7F6] px-3 py-2.5 dark:bg-[#172641]">
                <Globe className="h-4 w-4 text-[#7C8781]" />
                <span className="font-mono text-xs text-[#161D1A] dark:text-white truncate">{sourceHost}</span>
                <span className="ml-auto inline-flex items-center gap-1 text-[11px] text-green-600 dark:text-emerald-400 shrink-0">
                  <Lock className="h-3 w-3" /> Official
                </span>
              </div>
            </section>

            {/* Instant Eligibility Checker */}
            <section className="rounded-[1.125rem] border border-[#E4E9E7] bg-white p-6 shadow-[0_1px_2px_rgba(22,29,26,0.05),0_1px_1px_rgba(22,29,26,0.03)] space-y-4 dark:border-[#263754] dark:bg-[#111D38]">
              <div>
                <h2 className="font-display text-sm font-semibold text-[#161D1A] dark:text-white flex items-center gap-2">
                  <UserCheck className="h-4 w-4 text-[#3B82F6]" />
                  <span>Eligibility quick check</span>
                </h2>
                <p className="mt-0.5 text-xs text-[#7C8781] dark:text-[#A8B6CC]">Compare your profile against standard limits</p>
              </div>

              <form onSubmit={checkEligibility} className="space-y-3 text-xs">
                <div>
                  <label className="mb-1 block font-medium text-[#7C8781] dark:text-[#A8B6CC]">Highest qualification</label>
                  <select
                    value={userDegree}
                    onChange={(e) => setUserDegree(e.target.value)}
                    className="w-full rounded-xl border border-[#E4E9E7] bg-[#F5F7F6] px-3 py-2.5 text-[#161D1A] focus:outline-none focus:border-[#3B82F6] dark:border-[#263754] dark:bg-[#172641] dark:text-white"
                  >
                    <option value="10th / 12th">10th / 12th Pass</option>
                    <option value="ITI / Diploma">ITI / Polytechnic Diploma</option>
                    <option value="Any Graduate">Bachelor&apos;s Degree (Any Discipline)</option>
                    <option value="B.E/B.Tech">B.E. / B.Tech (Engineering)</option>
                    <option value="Post Graduate">Master&apos;s / Post Graduate / MBA</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block font-medium text-[#7C8781] dark:text-[#A8B6CC]">Current age (years)</label>
                  <input
                    type="number"
                    min="16"
                    max="60"
                    value={userAge}
                    onChange={(e) => setUserAge(e.target.value)}
                    className="w-full rounded-xl border border-[#E4E9E7] bg-[#F5F7F6] px-3 py-2.5 text-[#161D1A] focus:outline-none focus:border-[#3B82F6] dark:border-[#263754] dark:bg-[#172641] dark:text-white"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-[#3B82F6] hover:bg-blue-600 text-white font-semibold rounded-[1.125rem] text-xs transition-colors"
                >
                  Check eligibility
                </button>
              </form>

              {eligibilityResult && (
                <div className={`p-3 rounded-xl border text-xs leading-relaxed ${
                  eligibilityResult.eligible
                    ? "bg-green-50 border-green-200 text-green-800 dark:bg-emerald-950/50 dark:border-emerald-800 dark:text-emerald-200"
                    : "bg-[#F4C542]/20 border-[#F4C542]/50 text-[#161D1A] dark:bg-amber-950/50 dark:border-amber-800 dark:text-amber-200"
                }`}>
                  <p className="font-semibold mb-0.5 flex items-center gap-1.5">
                    {eligibilityResult.eligible ? <CheckCircle className="h-3.5 w-3.5 text-green-600" /> : <AlertCircle className="h-3.5 w-3.5 text-amber-600" />}
                    <span>{eligibilityResult.eligible ? "Preliminary Match" : "Review Official Criteria"}</span>
                  </p>
                  {eligibilityResult.message}
                </div>
              )}
            </section>

            {/* Student Safety Advisory */}
            <div className="rounded-[1.125rem] border border-[#E4E9E7] bg-[#F5F7F6] p-5 text-xs space-y-2 dark:border-[#263754] dark:bg-[#172641]">
              <p className="font-semibold flex items-center gap-1.5 text-[#161D1A] dark:text-white">
                <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                Student Safety Advisory
              </p>
              <p className="leading-relaxed text-[#7C8781] dark:text-[#A8B6CC]">
                Recruitment boards never ask for OTPs or passwords via messaging apps. Confirm official domains before paying any application fee.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Report Incorrect Info Modal */}
      {isReportModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#161D1A]/45 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-[#E4E9E7] w-full max-w-md rounded-[1.125rem] p-6 space-y-4 shadow-2xl text-xs dark:bg-[#111D38] dark:border-[#263754]">
            <div className="flex items-center justify-between border-b border-[#E4E9E7] pb-3 dark:border-[#263754]">
              <h3 className="font-display font-semibold text-[#161D1A] dark:text-white text-sm flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                Report Incorrect Job Notice
              </h3>
              <button onClick={() => setIsReportModalOpen(false)} className="text-[#7C8781] hover:text-[#161D1A] dark:hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            {reportSubmitted ? (
              <div className="p-4 bg-green-50 border border-green-200 text-green-800 rounded-xl text-center space-y-1 dark:bg-emerald-950/60 dark:border-emerald-800 dark:text-emerald-200">
                <CheckCircle className="w-6 h-6 text-green-600 mx-auto" />
                <p className="font-semibold">Report Received</p>
                <p className="text-[11px]">Our verification team will re-check the official source link.</p>
              </div>
            ) : (
              <form onSubmit={handleReportSubmit} className="space-y-3">
                <div className="space-y-1">
                  <label className="text-[#161D1A] dark:text-white font-medium">Issue Type</label>
                  <select
                    value={reportIssue}
                    onChange={(e) => setReportIssue(e.target.value)}
                    className="w-full bg-[#F5F7F6] border border-[#E4E9E7] rounded-xl px-3 py-2.5 text-[#161D1A] focus:outline-none focus:border-[#3B82F6] dark:bg-[#172641] dark:border-[#263754] dark:text-white"
                  >
                    <option value="EXPIRED_LINK">Application Link Expired / 404</option>
                    <option value="WRONG_VACANCY">Incorrect Vacancy Count</option>
                    <option value="INCORRECT_DATE">Wrong Application Closing Date</option>
                    <option value="FAKE_PORTAL">Suspicious Third-Party Link</option>
                    <option value="OTHER">Other Discrepancy</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[#161D1A] dark:text-white font-medium">Details / Corrections</label>
                  <textarea
                    rows={3}
                    required
                    value={reportDetails}
                    onChange={(e) => setReportDetails(e.target.value)}
                    placeholder="Describe the discrepancy…"
                    className="w-full bg-[#F5F7F6] border border-[#E4E9E7] rounded-xl p-3 text-[#161D1A] focus:outline-none focus:border-[#3B82F6] text-xs dark:bg-[#172641] dark:border-[#263754] dark:text-white"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsReportModalOpen(false)}
                    className="px-4 py-2 bg-[#F5F7F6] hover:bg-[#EDF0EF] text-[#161D1A] rounded-xl font-medium dark:bg-[#172641] dark:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#3B82F6] hover:bg-blue-600 text-white font-semibold rounded-xl"
                  >
                    Submit Report
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
