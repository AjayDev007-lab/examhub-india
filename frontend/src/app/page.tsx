"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search, ArrowRight, Calendar, ExternalLink,
  BookOpen, Briefcase, GraduationCap, ChevronRight,
  Info, ShieldCheck, X, Sparkles, FileText, Library, Target, Clock
} from "lucide-react";
import { OfficialSourceNotice, VerificationBadge } from "@/components/DesignSystem";

export default function HomePage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [jobs, setJobs] = useState<any[]>([]);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [jobsUnavailable, setJobsUnavailable] = useState(false);
  const [upcomingDates, setUpcomingDates] = useState<any[]>([]);
  const [datesUnavailable, setDatesUnavailable] = useState(false);
  const [portalOpen, setPortalOpen] = useState(false);
  const portalTriggerRef = useRef<HTMLButtonElement | null>(null);
  const portalDialogRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!portalOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const dialog = portalDialogRef.current;
    const getFocusable = () => dialog?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    dialog?.querySelector<HTMLElement>("button")?.focus();
    const handleDialogKeys = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setPortalOpen(false);
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = getFocusable();
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", handleDialogKeys);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleDialogKeys);
      portalTriggerRef.current?.focus();
    };
  }, [portalOpen]);

  useEffect(() => {
    fetch("/api/jobs?limit=6")
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw new Error("Jobs unavailable");
        const list = Array.isArray(data) ? data : data.jobs || [];
        setJobs(list);
      })
      .catch(() => setJobsUnavailable(true))
      .finally(() => setLoadingJobs(false));

    fetch("/api/updates?category=EXAM&limit=4")
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw new Error("Dates unavailable");
        const list = data.updates || [];
        setUpcomingDates(list.slice(0, 4).map((update: any) => {
          const dateValue = update.important_dates?.exam_date || update.important_dates?.application_end || update.publication_date;
          const parsedDate = dateValue ? new Date(dateValue) : null;
          const validDate = parsedDate && !Number.isNaN(parsedDate.getTime());
          return {
            title: update.title,
            authority: update.organization,
            monthShort: validDate ? parsedDate!.toLocaleDateString("en-IN", { month: "short" }) : "TBA",
            dayNum: validDate ? String(parsedDate!.getDate()).padStart(2, "0") : "—",
            dateLabel: validDate ? parsedDate!.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "See source notice",
            verified: update.verification_badge === "OFFICIALLY_VERIFIED",
            officialUrl: update.official_notification_url || update.source_url,
          };
        }));
      })
      .catch(() => setDatesUnavailable(true));
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const tasks = [
    {
      title: "Find an exam",
      description: "Dates, who can apply, and how",
      href: "/updates/exams",
      tag: "Dates & rules",
      iconBg: "bg-blue-50 dark:bg-blue-950/60",
      iconColor: "text-[#3B82F6] dark:text-blue-300",
      icon: Calendar,
    },
    {
      title: "Check a result",
      description: "Go to the official result page",
      href: "/results",
      tag: "Official portals",
      iconBg: "bg-green-50 dark:bg-emerald-950/60",
      iconColor: "text-green-600 dark:text-emerald-300",
      icon: ShieldCheck,
    },
    {
      title: "Find a job",
      description: "Open roles and last dates",
      href: "/jobs",
      tag: "Open opportunities",
      iconBg: "bg-amber-50 dark:bg-amber-950/60",
      iconColor: "text-amber-600 dark:text-amber-300",
      icon: Briefcase,
    },
    {
      title: "Study help",
      description: "Notes, syllabus, and past papers",
      href: "/school",
      tag: "Classes 6–12 & College",
      iconBg: "bg-violet-50 dark:bg-violet-950/60",
      iconColor: "text-violet-600 dark:text-violet-300",
      icon: BookOpen,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-6 pb-16 space-y-10">

      {/* 1. HERO SURFACE (Soft Pastel Studio) */}
      <section className="overflow-hidden rounded-[1.125rem] border border-[#E4E9E7] bg-white shadow-[0_1px_2px_rgba(22,29,26,0.05),0_1px_1px_rgba(22,29,26,0.03)] dark:border-[#263754] dark:bg-[#111D38]">
        <div className="relative overflow-hidden bg-[#F5F7F6] px-5 py-8 sm:px-9 sm:py-11 dark:bg-[#172641]/70">
          <div aria-hidden="true" className="pointer-events-none absolute -right-12 top-0 h-full w-1/2 opacity-70 bg-[radial-gradient(circle_at_70%_30%,rgba(59,130,246,0.14),transparent_62%),radial-gradient(circle_at_30%_80%,rgba(244,197,66,0.12),transparent_60%)]" />

          <div className="relative grid gap-8 lg:grid-cols-[1.45fr_1fr] lg:items-center">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#E4E9E7] bg-white px-3 py-1 text-xs font-medium text-[#7C8781] dark:border-[#263754] dark:bg-[#111D38] dark:text-[#A8B6CC]">
                  <ShieldCheck className="h-3.5 w-3.5 text-green-600 dark:text-emerald-400" aria-hidden="true" />
                  Independent portal, verified links
                </span>
                <button
                  type="button"
                  ref={portalTriggerRef}
                  onClick={() => setPortalOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E4E9E7] bg-white px-3 py-1 text-xs font-semibold text-[#3B82F6] transition-colors hover:border-[#3B82F6]/40 dark:border-[#263754] dark:bg-[#111D38] dark:text-blue-300"
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Explore ExamHub
                </button>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight leading-[1.12] text-[#161D1A] dark:text-white">
                What do you need help with today?
              </h1>

              <p className="max-w-xl text-sm leading-relaxed text-[#7C8781] dark:text-[#A8B6CC]">
                Find government job alerts, exam dates, official results, and study resources in one place. Every update links directly to its official website.
              </p>

              {/* Search Bar */}
              <form onSubmit={handleSearchSubmit} className="pt-1">
                <div className="flex flex-col sm:flex-row items-stretch gap-2 rounded-[1.125rem] border border-[#E4E9E7] bg-white p-1.5 shadow-[0_1px_2px_rgba(22,29,26,0.05),0_1px_1px_rgba(22,29,26,0.03)] focus-within:border-[#3B82F6] dark:border-[#263754] dark:bg-[#111D38]">
                  <div className="flex flex-1 items-center gap-2.5 px-3">
                    <Search className="w-4 h-4 text-[#7C8781] shrink-0" aria-hidden="true" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search jobs, exams, results, deadlines…"
                      className="w-full bg-transparent py-2 text-sm text-[#161D1A] placeholder-[#7C8781] focus:outline-none dark:text-white dark:placeholder-[#A8B6CC]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="min-h-11 rounded-[10px] bg-[#3B82F6] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-600 flex items-center justify-center gap-1.5"
                  >
                    <span>Search</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </form>

              {/* Quick Suggestions & Links */}
              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                <span className="text-[#7C8781] dark:text-[#A8B6CC] font-medium">Quick links:</span>
                {[
                  { label: "Admit cards", href: "/updates/admit-cards" },
                  { label: "Exam dates", href: "/updates/exams" },
                  { label: "Results", href: "/results" },
                  { label: "Govt jobs", href: "/jobs" },
                  { label: "Class 10 & 12", href: "/school" },
                ].map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    className="min-h-9 inline-flex items-center rounded-full border border-[#E4E9E7] bg-white px-3 py-1 text-xs font-medium text-[#161D1A] hover:border-[#3B82F6]/40 hover:text-[#3B82F6] transition-colors dark:border-[#263754] dark:bg-[#111D38] dark:text-slate-200 dark:hover:text-blue-300"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>

              <p className="flex items-start gap-1.5 text-xs text-[#7C8781] dark:text-[#A8B6CC]">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                We do not host official documents. Always confirm details on the official website.
              </p>
            </div>

            {/* Right Studio Quick-Overview Card */}
            <div className="rounded-[1.125rem] border border-[#E4E9E7] bg-white p-5 shadow-[0_1px_2px_rgba(22,29,26,0.05),0_1px_1px_rgba(22,29,26,0.03)] space-y-4 dark:border-[#263754] dark:bg-[#111D38]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[#7C8781] dark:text-[#A8B6CC]">Live Snapshot</p>
                  <h2 className="font-display text-base font-semibold text-[#161D1A] dark:text-white">Verified student pathways</h2>
                </div>
                <VerificationBadge verified />
              </div>

              <div className="grid grid-cols-3 divide-x divide-[#E4E9E7] rounded-[1rem] bg-[#F5F7F6] py-3 text-center dark:divide-[#263754] dark:bg-[#172641]">
                <div className="px-2">
                  <p className="font-display text-lg font-bold tabular-nums text-[#161D1A] dark:text-white">
                    {loadingJobs ? "…" : jobsUnavailable ? "—" : jobs.length}
                  </p>
                  <p className="text-[11px] text-[#7C8781] dark:text-[#A8B6CC]">Latest jobs</p>
                </div>
                <div className="px-2">
                  <p className="font-display text-lg font-bold tabular-nums text-[#161D1A] dark:text-white">
                    {datesUnavailable ? "—" : upcomingDates.length}
                  </p>
                  <p className="text-[11px] text-[#7C8781] dark:text-[#A8B6CC]">Exam updates</p>
                </div>
                <div className="px-2">
                  <p className="font-display text-lg font-bold tabular-nums text-[#161D1A] dark:text-white">36</p>
                  <p className="text-[11px] text-[#7C8781] dark:text-[#A8B6CC]">States & UTs</p>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <Link href="/dashboard" className="flex items-center justify-between rounded-xl bg-[#F5F7F6] px-3.5 py-2.5 font-medium text-[#161D1A] hover:bg-[#EDF0EF] transition-colors dark:bg-[#172641] dark:text-white dark:hover:bg-[#1E3154]">
                  <span>Open Student Dashboard</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#3B82F6]" />
                </Link>
                <Link href="/official-websites" className="flex items-center justify-between rounded-xl bg-[#F5F7F6] px-3.5 py-2.5 font-medium text-[#161D1A] hover:bg-[#EDF0EF] transition-colors dark:bg-[#172641] dark:text-white dark:hover:bg-[#1E3154]">
                  <span>Official Portal Directory</span>
                  <ExternalLink className="h-3.5 w-3.5 text-[#7C8781]" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. START WITH WHAT YOU NEED */}
      <section aria-labelledby="start-tasks-heading">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <h2 id="start-tasks-heading" className="font-display text-xl font-semibold tracking-tight text-[#161D1A] dark:text-white">
              Start with what you need
            </h2>
            <p className="mt-0.5 text-xs sm:text-sm text-[#7C8781] dark:text-[#A8B6CC]">
              Choose what you are trying to do today
            </p>
          </div>
          <Link href="/search" className="hidden sm:inline-flex items-center gap-1 text-sm font-medium text-[#3B82F6] hover:text-[#161D1A] dark:hover:text-white">
            See all topics <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {tasks.map((task) => {
            const Icon = task.icon;
            return (
              <Link
                key={task.title}
                href={task.href}
                className="group flex flex-col justify-between rounded-[1.125rem] border border-[#E4E9E7] bg-white p-5 shadow-[0_1px_2px_rgba(22,29,26,0.05),0_1px_1px_rgba(22,29,26,0.03)] transition-colors hover:border-[#161D1A]/20 dark:border-[#263754] dark:bg-[#111D38] dark:hover:border-blue-400/50"
              >
                <div className="space-y-3">
                  <div className={`grid h-10 w-10 place-items-center rounded-xl ${task.iconBg} ${task.iconColor}`}>
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-display text-base font-semibold text-[#161D1A] group-hover:text-[#3B82F6] dark:text-white flex items-center justify-between">
                      <span>{task.title}</span>
                      <ChevronRight className="h-4 w-4 text-[#3B82F6] opacity-0 transition-opacity group-hover:opacity-100" />
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#7C8781] dark:text-[#A8B6CC]">
                      {task.description}
                    </p>
                  </div>
                </div>
                <div className="mt-4 pt-3 border-t border-[#E4E9E7] dark:border-[#263754] text-[11px] font-medium text-[#7C8781] dark:text-[#A8B6CC]">
                  {task.tag}
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3. LATEST JOB ALERTS */}
      <section aria-labelledby="latest-jobs-heading">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <h2 id="latest-jobs-heading" className="font-display text-xl font-semibold tracking-tight text-[#161D1A] dark:text-white">
              Latest job alerts
            </h2>
            <p className="mt-0.5 text-xs sm:text-sm text-[#7C8781] dark:text-[#A8B6CC]">
              Open notifications with direct links to official portals
            </p>
          </div>
          <Link href="/jobs" className="inline-flex items-center gap-1 text-sm font-medium text-[#3B82F6] hover:text-[#161D1A] dark:hover:text-white">
            View all jobs <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {loadingJobs ? (
          <div className="rounded-[1.125rem] border border-[#E4E9E7] bg-white p-8 text-center text-xs text-[#7C8781] dark:border-[#263754] dark:bg-[#111D38] dark:text-[#A8B6CC]">
            Loading latest notifications…
          </div>
        ) : jobsUnavailable ? (
          <div className="rounded-[1.125rem] border border-[#E4E9E7] bg-white p-8 text-center text-xs text-[#7C8781] space-y-2 dark:border-[#263754] dark:bg-[#111D38] dark:text-[#A8B6CC]">
            <p className="font-display text-sm font-semibold text-[#161D1A] dark:text-white">Job notices could not be loaded</p>
            <p>Please try again later or browse the official portals directly.</p>
          </div>
        ) : jobs.length === 0 ? (
          <div className="rounded-[1.125rem] border border-[#E4E9E7] bg-white p-8 text-center text-xs text-[#7C8781] space-y-2 dark:border-[#263754] dark:bg-[#111D38] dark:text-[#A8B6CC]">
            <p className="font-display text-sm font-semibold text-[#161D1A] dark:text-white">No active notices currently indexed</p>
            <p>Check back shortly or visit the official portals directly.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {jobs.slice(0, 3).map((job: any) => {
              const deadlineRaw = job.application_end_date || job.application_deadline || job.last_date_to_apply;
              const deadlineStr = deadlineRaw
                ? new Date(deadlineRaw).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
                : null;
              return (
                <div
                  key={job.id || job.slug}
                  className="flex flex-col rounded-[1.125rem] border border-[#E4E9E7] bg-white p-5 shadow-[0_1px_2px_rgba(22,29,26,0.05),0_1px_1px_rgba(22,29,26,0.03)] transition-colors hover:border-[#161D1A]/20 dark:border-[#263754] dark:bg-[#111D38]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="grid h-9 w-9 place-items-center rounded-xl bg-[#F5F7F6] text-[#161D1A] dark:bg-[#172641] dark:text-white">
                      <Briefcase className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <VerificationBadge verified={Boolean(job.official_application_url || job.official_apply_url || job.source_website_url)} />
                  </div>

                  <Link href={`/jobs/${job.slug || job.id}`} className="mt-4 group">
                    <h3 className="font-display text-base font-semibold leading-snug tracking-tight text-[#161D1A] group-hover:text-[#3B82F6] dark:text-white line-clamp-2">
                      {job.title}
                    </h3>
                  </Link>
                  <p className="mt-1 text-xs text-[#7C8781] dark:text-[#A8B6CC] line-clamp-1">
                    {job.organization_name || job.organization || "Official Authority"}
                  </p>

                  {deadlineStr && (
                    <div className="mt-4 inline-flex items-center gap-1.5 rounded-[10px] bg-[#F5F7F6] px-2.5 py-1.5 text-xs text-[#161D1A] dark:bg-[#172641] dark:text-slate-200">
                      <Clock className="h-3.5 w-3.5 text-[#7C8781]" aria-hidden="true" />
                      <span>Last date: {deadlineStr}</span>
                    </div>
                  )}

                  <div className="mt-auto pt-4 flex items-center justify-between text-sm font-medium">
                    <Link
                      href={`/jobs/${job.slug || job.id}`}
                      className="inline-flex items-center gap-1 text-[#3B82F6] hover:text-[#161D1A] dark:hover:text-white"
                    >
                      View details <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    {(job.official_application_url || job.official_url) && (
                      <a
                        href={job.official_application_url || job.official_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-[#7C8781] hover:text-[#161D1A] dark:text-[#A8B6CC] dark:hover:text-white"
                      >
                        Official site <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 4. UPCOMING EXAMS & HELPFUL REMINDERS */}
      <section aria-labelledby="upcoming-dates-heading">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-end justify-between gap-4">
              <div>
                <h2 id="upcoming-dates-heading" className="font-display text-xl font-semibold tracking-tight text-[#161D1A] dark:text-white">
                  Upcoming exams &amp; dates
                </h2>
                <p className="mt-0.5 text-xs sm:text-sm text-[#7C8781] dark:text-[#A8B6CC]">
                  Key application windows and examination schedules
                </p>
              </div>
              <Link href="/updates/exams" className="inline-flex items-center gap-1 text-sm font-medium text-[#3B82F6] hover:text-[#161D1A] dark:hover:text-white shrink-0">
                View all exams <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {datesUnavailable ? (
              <div className="rounded-[1.125rem] border border-[#E4E9E7] bg-white p-5 text-sm text-[#7C8781] dark:border-[#263754] dark:bg-[#111D38] dark:text-[#A8B6CC]">
                Current exam updates are unavailable. Please check the source portals directly.
              </div>
            ) : upcomingDates.length === 0 ? (
              <div className="rounded-[1.125rem] border border-[#E4E9E7] bg-white p-5 text-sm text-[#7C8781] dark:border-[#263754] dark:bg-[#111D38] dark:text-[#A8B6CC]">
                No upcoming exam dates are listed right now.
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {upcomingDates.map((item, idx) => (
                  <div
                    key={`${item.title}-${idx}`}
                    className="flex items-center gap-4 rounded-[1.125rem] border border-[#E4E9E7] bg-white p-5 shadow-[0_1px_2px_rgba(22,29,26,0.05),0_1px_1px_rgba(22,29,26,0.03)] transition-colors hover:border-[#161D1A]/20 dark:border-[#263754] dark:bg-[#111D38]"
                  >
                    <div className={`grid h-14 w-14 shrink-0 place-items-center rounded-[1.125rem] ${idx % 2 === 0 ? "bg-blue-50 text-blue-600 dark:bg-blue-950/70 dark:text-blue-300" : "bg-violet-50 text-violet-600 dark:bg-violet-950/70 dark:text-violet-300"}`}>
                      <span className="font-display text-[10px] font-semibold uppercase tracking-wider">{item.monthShort}</span>
                      <span className="font-display text-xl font-bold leading-none tabular-nums">{item.dayNum}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="truncate font-display text-sm sm:text-base font-semibold tracking-tight text-[#161D1A] dark:text-white">
                          {item.title}
                        </p>
                      </div>
                      <p className="mt-0.5 truncate text-xs text-[#7C8781] dark:text-[#A8B6CC]">{item.authority}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <VerificationBadge verified={item.verified} />
                        {item.officialUrl && (
                          <a
                            href={item.officialUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#3B82F6] hover:underline"
                          >
                            Source <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Helpful Reminders Card */}
          <div className="rounded-[1.125rem] border border-[#E4E9E7] bg-white p-5 shadow-[0_1px_2px_rgba(22,29,26,0.05),0_1px_1px_rgba(22,29,26,0.03)] space-y-4 dark:border-[#263754] dark:bg-[#111D38]">
            <div>
              <h3 className="font-display text-base font-semibold text-[#161D1A] dark:text-white">
                Helpful reminders
              </h3>
              <p className="text-xs text-[#7C8781] dark:text-[#A8B6CC] mt-0.5">
                Keep these timelines in mind
              </p>
            </div>

            <div className="divide-y divide-[#E4E9E7] dark:divide-[#263754]">
              <div className="py-3 first:pt-0">
                <span className="text-xs font-semibold text-amber-700 dark:text-amber-300 block">Civil Services &amp; Defence</span>
                <p className="text-xs text-[#7C8781] dark:text-[#A8B6CC] mt-0.5">
                  Check eligibility criteria before applying on upsc.gov.in.
                </p>
              </div>
              <div className="py-3">
                <span className="text-xs font-semibold text-[#3B82F6] dark:text-blue-300 block">Board &amp; University Results</span>
                <p className="text-xs text-[#7C8781] dark:text-[#A8B6CC] mt-0.5">
                  Keep your registration roll number and date of birth ready for official portals.
                </p>
              </div>
              <div className="py-3 last:pb-0">
                <span className="text-xs font-semibold text-green-700 dark:text-emerald-300 block">Scholarship Applications</span>
                <p className="text-xs text-[#7C8781] dark:text-[#A8B6CC] mt-0.5">
                  Check eligibility and application details with the scholarship provider.
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-[#E4E9E7] dark:border-[#263754]">
              <Link
                href="/dashboard"
                className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#F5F7F6] hover:bg-[#EDF0EF] border border-[#E4E9E7] text-xs font-semibold text-[#161D1A] transition-colors dark:bg-[#172641] dark:border-[#263754] dark:text-white dark:hover:bg-[#1E3154]"
              >
                <span>Save dates to your account</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. POPULAR STUDY RESOURCES & SECTIONS */}
      <section aria-labelledby="explore-sections-heading">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="explore-sections-heading" className="font-display text-xl font-semibold tracking-tight text-[#161D1A] dark:text-white">
              Popular study resources
            </h2>
            <p className="mt-0.5 text-xs sm:text-sm text-[#7C8781] dark:text-[#A8B6CC]">
              Free notes, previous papers, and career preparation tools
            </p>
          </div>
          <Link href="/school" className="inline-flex items-center gap-1 text-sm font-medium text-[#3B82F6] hover:text-[#161D1A] dark:hover:text-white">
            View all resources <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[
            { title: "School Learning", text: "Mathematics, Science, Social Studies, and board syllabi.", badge: "Class 6 to 12", href: "/school", icon: BookOpen },
            { title: "University Papers", text: "Previous semester question papers by university and course.", badge: "Undergraduate", href: "/university", icon: Library },
            { title: "AI Career & Exam Tools", text: "Preparation guidance, IT careers, and study planning tools.", badge: "Competitive exams", href: "/ai-tools", icon: Target },
          ].map(({ title, text, badge, href, icon: Icon }) => (
            <Link
              key={title}
              href={href}
              className="group flex flex-col rounded-[1.125rem] border border-[#E4E9E7] bg-white p-5 shadow-[0_1px_2px_rgba(22,29,26,0.05),0_1px_1px_rgba(22,29,26,0.03)] transition-colors hover:border-[#161D1A]/20 dark:border-[#263754] dark:bg-[#111D38]"
            >
              <div className="grid h-9 w-9 place-items-center rounded-xl bg-[#F5F7F6] text-[#161D1A] dark:bg-[#172641] dark:text-blue-300">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </div>
              <p className="mt-4 font-display text-base font-semibold tracking-tight text-[#161D1A] group-hover:text-[#3B82F6] dark:text-white">
                {title}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#7C8781] dark:text-[#A8B6CC]">{text}</p>
              <div className="mt-auto pt-4 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F7F6] px-2.5 py-1 text-[11px] font-medium text-[#161D1A] dark:bg-[#172641] dark:text-slate-200">
                  <GraduationCap className="h-3 w-3 text-[#7C8781]" aria-hidden="true" />
                  {badge}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#3B82F6]">
                  Open <ArrowRight className="h-3 w-3" />
                </span>
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { title: "IT & Private Jobs", href: "/jobs/it", icon: Sparkles },
            { title: "Notes & Textbooks", href: "/school/books", icon: FileText },
            { title: "Admit Cards", href: "/updates/admit-cards", icon: Calendar },
            { title: "Scholarships", href: "/updates/scholarships", icon: ShieldCheck },
          ].map(({ title, href, icon: Icon }) => (
            <Link
              key={title}
              href={href}
              className="flex items-center justify-between rounded-[1.125rem] border border-[#E4E9E7] bg-white px-4 py-3 text-sm font-medium text-[#161D1A] shadow-[0_1px_2px_rgba(22,29,26,0.05)] hover:bg-[#F5F7F6] transition-colors dark:border-[#263754] dark:bg-[#111D38] dark:text-white dark:hover:bg-[#172641]"
            >
              <span className="flex items-center gap-2.5">
                <Icon className="h-4 w-4 text-[#3B82F6]" aria-hidden="true" />
                <span>{title}</span>
              </span>
              <ChevronRight className="h-4 w-4 text-[#7C8781]" />
            </Link>
          ))}
        </div>
      </section>

      {/* 6. INDEPENDENT GUIDE NOTICE CALLOUT */}
      <section>
        <OfficialSourceNotice authorityName="educational and recruitment" />
      </section>

      {portalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#161D1A]/45 p-4 backdrop-blur-sm animate-in fade-in duration-200"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setPortalOpen(false);
          }}
        >
          <section
            ref={portalDialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="portal-dialog-title"
            className="relative my-auto w-full max-w-2xl overflow-hidden rounded-[1.125rem] border border-[#E4E9E7] bg-white p-6 shadow-2xl sm:p-8 dark:border-[#263754] dark:bg-[#111D38]"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-[#E4E9E7] bg-[#F5F7F6] px-3 py-1 text-xs font-medium text-[#3B82F6] dark:border-[#263754] dark:bg-[#172641] dark:text-blue-300">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> Explore ExamHub India
                </span>
                <h2 id="portal-dialog-title" className="mt-3 font-display text-2xl font-semibold tracking-tight text-[#161D1A] dark:text-white">What are you looking for?</h2>
                <p className="mt-1 text-sm leading-relaxed text-[#7C8781] dark:text-[#A8B6CC]">Choose a path to go directly to verified exam information, jobs, or study materials.</p>
              </div>
              <button
                type="button"
                onClick={() => setPortalOpen(false)}
                aria-label="Close dialog"
                className="rounded-full border border-[#E4E9E7] bg-[#F5F7F6] p-2 text-[#7C8781] hover:text-[#161D1A] dark:border-[#263754] dark:bg-[#172641] dark:text-slate-300"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {tasks.map((task) => {
                const Icon = task.icon;
                return (
                  <Link
                    key={task.title}
                    href={task.href}
                    onClick={() => setPortalOpen(false)}
                    className="group flex items-center gap-3.5 rounded-[1.125rem] border border-[#E4E9E7] bg-[#F5F7F6] p-4 transition-colors hover:border-[#3B82F6]/40 hover:bg-white dark:border-[#263754] dark:bg-[#172641] dark:hover:bg-[#1E3154]"
                  >
                    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${task.iconBg} ${task.iconColor}`}>
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-sm font-semibold text-[#161D1A] dark:text-white">{task.title}</span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-[#7C8781] dark:text-[#A8B6CC]">{task.description}</span>
                    </span>
                    <ArrowRight className="h-4 w-4 text-[#7C8781] group-hover:text-[#3B82F6]" />
                  </Link>
                );
              })}
            </div>
            <div className="mt-6 flex flex-col gap-3 border-t border-[#E4E9E7] pt-4 text-xs text-[#7C8781] sm:flex-row sm:items-center sm:justify-between dark:border-[#263754] dark:text-[#A8B6CC]">
              <span className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-green-600" aria-hidden="true" /> Independent guide. Always verify key details on official sources.</span>
              <Link href="/search" onClick={() => setPortalOpen(false)} className="inline-flex items-center gap-1 font-semibold text-[#3B82F6] hover:underline">Browse everything <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></Link>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
