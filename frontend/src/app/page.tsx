"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search, ArrowRight, Calendar, ExternalLink, CheckCircle2,
  BookOpen, Briefcase, Award, GraduationCap, ChevronRight,
  Info, ShieldCheck, X, Sparkles, FileText
} from "lucide-react";
import { Badge, OfficialSourceNotice } from "@/components/DesignSystem";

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
    fetch("/api/jobs?limit=5")
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw new Error("Jobs unavailable");
        const list = Array.isArray(data) ? data : data.jobs || [];
        setJobs(list);
      })
      .catch(() => setJobsUnavailable(true))
      .finally(() => setLoadingJobs(false));
    fetch("/api/updates?category=EXAM&limit=3")
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw new Error("Dates unavailable");
        const list = data.updates || [];
        setUpcomingDates(list.slice(0, 3).map((update: any) => {
          const dateValue = update.important_dates?.exam_date || update.important_dates?.application_end || update.publication_date;
          const parsedDate = dateValue ? new Date(dateValue) : null;
          return {
            title: update.title,
            authority: update.organization,
            dateLabel: parsedDate && !Number.isNaN(parsedDate.getTime()) ? parsedDate.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "See source notice",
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
      iconBg: "bg-[#EAF1FF]",
      iconColor: "#245FDB",
      icon: (
        <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="#245FDB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
          <line x1="16" y1="2" x2="16" y2="6"></line>
          <line x1="8" y1="2" x2="8" y2="6"></line>
          <line x1="3" y1="10" x2="21" y2="10"></line>
        </svg>
      ),
    },
    {
      title: "Check a result",
      description: "Go to the official result page",
      href: "/results",
      tag: "Official portals",
      iconBg: "bg-[#E9F6EF]",
      iconColor: "#26845D",
      icon: (
        <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="#26845D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
          <polyline points="22 4 12 14.01 9 11.01"></polyline>
        </svg>
      ),
    },
    {
      title: "Find a job",
      description: "Open roles and last dates",
      href: "/jobs",
      tag: "Open opportunities",
      iconBg: "bg-[#FFF3DF]",
      iconColor: "#B57812",
      icon: (
        <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="#B57812" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
          <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
        </svg>
      ),
    },
    {
      title: "Study help",
      description: "Notes, syllabus, and past papers",
      href: "/school",
      tag: "Classes 6–12 & College",
      iconBg: "bg-[#F2ECFF]",
      iconColor: "#7654BE",
      icon: (
        <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="#7654BE" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
        </svg>
      ),
    },
  ];

  return (
    <div className="space-y-12 pb-16">
      
      {/* 1. HERO SECTION (Clean, Warm Navy & White, High-Trust) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        <div className="relative rounded-3xl bg-gradient-to-br from-[#F2F7FF] to-[#E8F1FF] border border-[#D9E6F7] p-6 sm:p-10 lg:p-12 overflow-hidden shadow-sm">
          
          {/* Subtle Decorative Geometry */}
          <div className="absolute right-0 top-0 w-96 h-96 bg-blue-200/40 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>
          <div className="absolute right-32 bottom-0 w-64 h-64 bg-amber-100/50 rounded-full blur-2xl pointer-events-none -mb-20"></div>

          <div className="relative z-10 max-w-2xl space-y-4">
            
            {/* Guide Badge */}
            <div className="inline-flex items-center gap-2 bg-white border border-[#D8E4F6] px-3.5 py-1 rounded-full text-xs font-bold text-[#435D7B] shadow-xs">
              <span className="w-2 h-2 rounded-full bg-[#2B9B6B]"></span>
              A HELPFUL GUIDE FOR STUDENTS
            </div>

            {/* Core Question Headline */}
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#152B4B] tracking-tight leading-tight">
              What do you need<br />help with today?
            </h1>

            <p className="text-sm sm:text-base text-[#62748C] leading-relaxed max-w-xl">
              Find exam dates, official results, job notifications, and study resources in one calm, dependable place.
            </p>

            <button
              type="button"
              ref={portalTriggerRef}
              onClick={() => setPortalOpen(true)}
              className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/55 px-4 py-2 text-sm font-bold text-[#245FDB] shadow-sm backdrop-blur-xl transition hover:bg-white/80 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#245FDB]"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Explore ExamHub
            </button>

            {/* Search Bar */}
            <form onSubmit={handleSearchSubmit} className="pt-2">
              <div className="relative flex flex-col sm:flex-row items-stretch gap-2 bg-white rounded-2xl border border-[#CFD9E7] p-2 shadow-sm focus-within:border-[#245FDB] focus-within:ring-2 focus-within:ring-blue-100 transition-all">
                <div className="flex-1 flex items-center px-3 gap-3">
                  <Search className="w-5 h-5 text-[#6D7F95] shrink-0" aria-hidden="true" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search exams, admit cards, results, deadlines..."
                    className="w-full text-sm sm:text-base text-[#152B4B] placeholder-[#7A8AA0] bg-transparent focus:outline-none py-2"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-3 rounded-xl bg-[#245FDB] hover:bg-[#1D4ED8] text-white text-sm font-bold shadow-sm transition-colors flex items-center justify-center gap-1.5"
                >
                  <span>Search</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>

            {/* Quick Suggestions */}
            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-[#62748C]">
              <span>Try:</span>
              {[
                { name: "UPSC Civil Services", href: "/search?q=UPSC" },
                { name: "NEET UG", href: "/search?q=NEET" },
                { name: "Board Results", href: "/results" },
                { name: "Govt Jobs", href: "/jobs" },
                { name: "Class 10 & 12", href: "/school" }
              ].map((pill) => (
                <Link
                  key={pill.name}
                  href={pill.href}
                  className="px-2.5 py-1 rounded-full bg-white border border-[#D9E4F2] text-[#245FDB] hover:bg-blue-50 font-semibold transition-colors"
                >
                  {pill.name}
                </Link>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2" aria-label="Popular exam searches">
              <span className="text-xs font-semibold text-[#62748C]">Quick links:</span>
              {[
                { label: "Admit cards", href: "/updates/admit-cards" },
                { label: "Application deadlines", href: "/search?q=deadline&category=DEADLINE" },
                { label: "Exam dates", href: "/updates/exams" },
                { label: "Results", href: "/results" },
              ].map((item) => (
                <Link key={item.label} href={item.href} className="min-h-10 inline-flex items-center rounded-xl border border-[#D9E4F2] bg-white px-3 text-xs font-bold text-[#245FDB] hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#245FDB]">
                  {item.label}
                </Link>
              ))}
            </div>

          </div>
        </div>
      </section>

      {/* 2. TASK CARDS: "START WITH WHAT YOU NEED" */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-[#152B4B] tracking-tight">
              Start with what you need
            </h2>
            <p className="text-xs sm:text-sm text-[#62748C]">
              Choose what you are trying to do today
            </p>
          </div>
          <Link
            href="/search"
            className="hidden sm:inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#245FDB] hover:underline"
          >
            See all topics <span>›</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {tasks.map((task) => (
            <Link
              key={task.title}
              href={task.href}
              className="group bg-white rounded-2xl border border-[#E4EAF2] p-5 shadow-xs hover:shadow-md hover:border-[#CFD9E7] transition-all flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center transition-transform group-hover:scale-105" style={{ backgroundColor: task.iconBg }}>
                  {task.icon}
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#152B4B] group-hover:text-[#245FDB] transition-colors flex items-center justify-between">
                    <span>{task.title}</span>
                    <span className="text-[#245FDB] opacity-0 group-hover:opacity-100 transition-opacity">›</span>
                  </h3>
                  <p className="text-xs text-[#62748C] mt-1 leading-relaxed">
                    {task.description}
                  </p>
                </div>
              </div>
              <div className="pt-3 mt-3 border-t border-slate-100 text-[11px] font-semibold text-slate-500">
                {task.tag}
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Explore the site's working learning and career sections. */}
      <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8" aria-labelledby="explore-sections-heading">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="mb-1 text-xs font-extrabold uppercase tracking-[0.14em] text-blue-700 dark:text-blue-300">Explore ExamHub</p>
            <h2 id="explore-sections-heading" className="text-xl font-black tracking-tight text-[#152B4B] dark:text-white sm:text-2xl">Study, plan, and find your next opportunity</h2>
          </div>
          <Link href="/search" className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-blue-700 transition hover:border-blue-300 dark:border-[#263754] dark:bg-[#111D38] dark:text-blue-300">
            Search all topics <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { title: "Government jobs", text: "Browse public sector and government recruitment notices.", href: "/jobs", icon: Briefcase },
            { title: "IT & private jobs", text: "Explore private sector and technology career openings.", href: "/jobs/it", icon: Sparkles },
            { title: "University question papers", text: "Find previous papers by university and course.", href: "/university", icon: BookOpen },
            { title: "School learning", text: "Open lessons, books, syllabi, and school papers.", href: "/school", icon: GraduationCap },
            { title: "Notes & study materials", text: "Browse the available school learning library.", href: "/school/books", icon: FileText },
            { title: "Educational videos", text: "Find chapter video lessons inside the school learning portal.", href: "/school", icon: BookOpen },
            { title: "AI career tools", text: "Use the career tools available on ExamHub.", href: "/ai-tools", icon: Sparkles },
          ].map(({ title, text, href, icon: Icon }) => (
            <Link key={title} href={href} className="group flex min-h-32 items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md dark:border-[#263754] dark:bg-[#111D38] dark:hover:border-blue-500">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300"><Icon className="h-5 w-5" aria-hidden="true" /></span>
              <span className="min-w-0">
                <span className="flex items-center gap-2 font-extrabold text-[#152B4B] group-hover:text-blue-700 dark:text-white dark:group-hover:text-blue-300">{title}<ChevronRight className="h-4 w-4 opacity-0 transition group-hover:translate-x-1 group-hover:opacity-100" aria-hidden="true" /></span>
                <span className="mt-1 block text-sm leading-relaxed text-slate-600 dark:text-[#A8B6CC]">{text}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. DATES & DEADLINES: "DON'T MISS THESE DATES" */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          {/* Main List (2 columns on desktop) */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between mb-2">
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-[#152B4B] tracking-tight">
                  Don’t miss these dates
                </h2>
                <p className="text-xs sm:text-sm text-[#62748C]">
                  Key application dates and schedules
                </p>
              </div>
              <Link href="/updates/exams" className="text-xs sm:text-sm font-bold text-[#245FDB] hover:underline">
                See all dates <span>›</span>
              </Link>
            </div>

            <div className="space-y-3">
              {datesUnavailable ? (
                <div className="rounded-2xl border border-[#E4EAF2] bg-white p-5 text-sm text-slate-600">Current exam updates are unavailable. Please check the source portals directly.</div>
              ) : upcomingDates.length === 0 ? (
                <div className="rounded-2xl border border-[#E4EAF2] bg-white p-5 text-sm text-slate-600">No upcoming exam dates are listed right now.</div>
              ) : upcomingDates.map((item, idx) => (
                <div
                  key={`${item.title}-${idx}`}
                  className="bg-white rounded-2xl border border-[#E4EAF2] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:shadow-xs transition-all"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-14 h-14 rounded-xl bg-[#F2F6FC] border border-[#E2EAF4] flex flex-col items-center justify-center shrink-0">
                      <span className="px-1 text-center text-[10px] font-bold leading-tight text-[#62748C]">
                        {item.dateLabel}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <h3 className="text-sm sm:text-base font-bold text-[#152B4B] leading-snug">
                        {item.title}
                      </h3>
                      <p className="text-xs text-[#62748C]">
                        {item.authority}
                      </p>
                    </div>
                  </div>

                  <div className="sm:text-right shrink-0">
                    <a
                      href={item.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#245FDB] hover:underline"
                    >
                      View source <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Notice & Dates Sidebar */}
          <div className="bg-white rounded-2xl border border-[#E4EAF2] p-5 space-y-4">
            <div>
              <h3 className="text-base font-bold text-[#152B4B]">
                Helpful reminders
              </h3>
              <p className="text-xs text-[#62748C] mt-0.5">
                Keep these timelines in mind
              </p>
            </div>

            <div className="divide-y divide-slate-100 space-y-3 pt-1">
              <div className="pt-3 first:pt-0">
                <span className="text-xs font-bold text-amber-700 block">Civil Services & Defence</span>
                <p className="text-xs text-slate-600 mt-0.5">
                  Check eligibility criteria before applying on upsc.gov.in.
                </p>
              </div>

              <div className="pt-3">
                <span className="text-xs font-bold text-blue-700 block">Board & University Results</span>
                <p className="text-xs text-slate-600 mt-0.5">
                  Keep your registration roll number and date of birth ready for official portals.
                </p>
              </div>

              <div className="pt-3">
                <span className="text-xs font-bold text-emerald-700 block">Scholarship Applications</span>
                <p className="text-xs text-slate-600 mt-0.5">
                  Check eligibility and application details with the scholarship provider.
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100">
              <Link
                href="/dashboard"
                className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-bold text-[#152B4B] transition-colors"
              >
                <span>Save dates to your account</span>
                <span>›</span>
              </Link>
            </div>
          </div>

        </div>
      </section>

      {/* 4. RECENT VERIFIED VACANCIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-[#152B4B] tracking-tight">
              Latest public job notifications
            </h2>
            <p className="text-xs sm:text-sm text-[#62748C]">
              Notices with source links where available
            </p>
          </div>
          <Link href="/jobs" className="text-xs sm:text-sm font-bold text-[#245FDB] hover:underline">
            View all jobs <span>›</span>
          </Link>
        </div>

        {loadingJobs ? (
          <div className="py-8 text-center text-xs text-slate-500">
            Loading latest notifications...
          </div>
        ) : jobsUnavailable ? (
          <div className="rounded-2xl bg-white border border-[#E4EAF2] p-8 text-center text-xs text-slate-600 space-y-2">
            <p className="font-semibold text-slate-800">Job notices could not be loaded</p>
            <p>Please try again later or browse the official portals directly.</p>
          </div>
        ) : jobs.length === 0 ? (
          <div className="rounded-2xl bg-white border border-[#E4EAF2] p-8 text-center text-xs text-slate-600 space-y-2">
            <p className="font-semibold text-slate-800">No active notices currently indexed</p>
            <p>Check back shortly or visit the official portals directly.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {jobs.slice(0, 3).map((job: any) => (
              <div
                key={job.id}
                className="bg-white rounded-2xl border border-[#E4EAF2] p-5 flex flex-col justify-between hover:shadow-xs transition-all space-y-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <Badge variant="accent">{job.category || "Public Notice"}</Badge>
                    {job.application_deadline && (
                      <Badge variant="closing">Closes {job.application_deadline.slice(0, 10)}</Badge>
                    )}
                  </div>
                  <h3 className="text-base font-bold text-[#152B4B] leading-snug line-clamp-2">
                    {job.title}
                  </h3>
                  <p className="text-xs text-[#62748C] mt-1 font-medium">
                    {job.organization || "Public Authority"}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#F0F4F8] flex items-center justify-between text-xs">
                    <span className="text-[11px] font-semibold text-slate-600">
                    Source information
                  </span>
                  {job.official_url ? (
                    <a
                      href={job.official_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-bold text-[#245FDB] hover:underline"
                    >
                      Official link <ExternalLink className="w-3 h-3" />
                    </a>
                  ) : (
                    <Link
                      href={`/jobs/${job.slug || job.id}`}
                      className="font-bold text-[#245FDB] hover:underline"
                    >
                      View notice ›
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 5. INDEPENDENT GUIDE NOTICE CALLOUT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <OfficialSourceNotice
          authorityName="educational and recruitment"
        />
      </section>

      {portalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#07152b]/45 p-4 backdrop-blur-md animate-in fade-in duration-200"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setPortalOpen(false);
          }}
        >
          <section
            ref={portalDialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="portal-dialog-title"
            className="relative my-auto w-full max-w-2xl overflow-hidden rounded-[2rem] border border-white/60 bg-white/70 p-6 shadow-[0_30px_100px_-25px_rgba(12,35,75,0.5)] backdrop-blur-2xl sm:p-9"
          >
            <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-sky-300/35 blur-3xl" />
            <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-indigo-300/25 blur-3xl" />
            <div className="relative">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white/65 px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] text-[#245FDB]">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> Your student dashboard starts here
                  </span>
                  <h2 id="portal-dialog-title" className="mt-4 text-2xl font-black tracking-tight text-[#152B4B] sm:text-3xl">What are you looking for?</h2>
                  <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#62748C]">Choose a path and get straight to trusted exam information, opportunities, or learning resources.</p>
                </div>
                <button type="button" onClick={() => setPortalOpen(false)} aria-label="Close dialog" className="rounded-full border border-white/80 bg-white/65 p-2 text-slate-600 shadow-sm transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#245FDB]">
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
              <div className="mt-7 grid gap-3 sm:grid-cols-2">
                {tasks.map((task, index) => (
                  <Link
                    key={task.title}
                    href={task.href}
                    onClick={() => setPortalOpen(false)}
                    className="group flex items-center gap-4 rounded-2xl border border-white/80 bg-white/55 p-4 shadow-[0_8px_24px_-18px_rgba(15,40,80,0.45)] backdrop-blur-xl transition hover:-translate-y-0.5 hover:border-blue-200 hover:bg-white/85 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#245FDB]"
                  >
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl" style={{ backgroundColor: task.iconBg }}>{task.icon}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-extrabold text-[#152B4B]">{task.title}</span>
                      <span className="mt-1 block text-xs leading-relaxed text-[#62748C]">{task.description}</span>
                    </span>
                    <span className="text-xs font-black text-[#245FDB]">0{index + 1}</span>
                  </Link>
                ))}
              </div>
              <div className="mt-6 flex flex-col gap-3 border-t border-white/70 pt-5 text-xs text-[#62748C] sm:flex-row sm:items-center sm:justify-between">
                <span className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" /> Independent guide. Verify key details with official sources.</span>
                <Link href="/search" onClick={() => setPortalOpen(false)} className="inline-flex items-center gap-1 font-bold text-[#245FDB] hover:underline">Browse everything <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></Link>
              </div>
            </div>
          </section>
        </div>
      )}

    </div>
  );
}
