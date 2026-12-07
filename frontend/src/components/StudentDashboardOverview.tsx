"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight, Bookmark, AlarmClock, FileText, GraduationCap,
  User, Settings, Briefcase, CalendarClock, CalendarDays,
  FileCheck2, Calendar, ChevronLeft, ChevronRight, ExternalLink
} from "lucide-react";
import { VerificationBadge } from "@/components/DesignSystem";

interface StudentDashboardOverviewProps {
  firstName: string;
  jobs: any[];
  upcomingExamEvents: any[];
  registeredExams: any[];
  resultNotices: any[];
  resultDateEvents: any[];
  calendarEvents: any[];
  loading: boolean;
  jobFeedUnavailable: boolean;
}

export default function StudentDashboardOverview({
  firstName,
  jobs,
  upcomingExamEvents,
  registeredExams,
  resultNotices,
  resultDateEvents,
  calendarEvents,
  loading,
  jobFeedUnavailable
}: StudentDashboardOverviewProps) {
  const [month, setMonth] = useState(() => new Date());
  const [selectedDay, setSelectedDay] = useState<number | null>(() => new Date().getDate());
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const todayFormatted = new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const monthLabel = month.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
  const firstWeekday = new Date(year, monthIndex, 1).getDay();
  const monthLength = new Date(year, monthIndex + 1, 0).getDate();
  const cells = [
    ...Array.from({ length: firstWeekday }, (_, index) => ({ day: null as number | null, key: `blank-${index}` })),
    ...Array.from({ length: monthLength }, (_, index) => ({ day: index + 1, key: `day-${index + 1}` }))
  ];
  const eventsForDay = (day: number) => calendarEvents.filter((event) => {
    const date = new Date(event.event_date);
    return date.getFullYear() === year && date.getMonth() === monthIndex && date.getDate() === day;
  });

  const quickLinks = [
    { label: "Saved Items", href: "/dashboard?tab=saved", icon: Bookmark },
    { label: "Reminders", href: "/dashboard?tab=reminders", icon: AlarmClock },
    { label: "My Applications", href: "/student/my-applications", icon: FileText },
    { label: "My Exams", href: "/student/my-exams", icon: GraduationCap },
    { label: "Profile", href: "/dashboard?tab=profile", icon: User },
    { label: "Settings", href: "/student/settings", icon: Settings },
  ];

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-widest text-[#7C8781] dark:text-[#A8B6CC]">
            Dashboard · {todayFormatted}
          </p>
          <h2 className="mt-1 font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#161D1A] dark:text-white">
            Good to see you{firstName ? `, ${firstName}` : ""}. Here is what matters today.
          </h2>
        </div>
        <Link href="/student/my-exams" className="inline-flex items-center gap-1 text-xs font-semibold text-[#3B82F6] hover:underline shrink-0">
          Manage my exams <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Quick Links Row (InspoAI 6-pill row, responsive 2-col -> 3-col -> 6-col) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {quickLinks.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              href={item.href}
              className="flex items-center gap-2.5 rounded-[1.125rem] border border-[#E4E9E7] bg-white px-3.5 py-2.5 text-left shadow-[0_1px_2px_rgba(22,29,26,0.05)] transition-colors hover:bg-[#F5F7F6] dark:border-[#263754] dark:bg-[#111D38] dark:hover:bg-[#172641]"
            >
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-blue-50 text-[#3B82F6] dark:bg-blue-950/60 dark:text-blue-300">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="truncate text-xs sm:text-sm font-medium text-[#161D1A] dark:text-white">{item.label}</span>
            </Link>
          );
        })}
      </div>

      {/* Main 3-column Studio Grid (2 cols left + 1 col right) */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 items-start">

        {/* LEFT COLUMN (2/3): Job Alerts + Upcoming Exams + Results to Check */}
        <div className="xl:col-span-2 space-y-5 min-w-0">

          {/* New Job Alerts */}
          <section aria-labelledby="dashboard-job-alerts" className="rounded-[1.125rem] border border-[#E4E9E7] bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(22,29,26,0.05),0_1px_1px_rgba(22,29,26,0.03)] dark:border-[#263754] dark:bg-[#111D38]">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#F5F7F6] text-[#161D1A] dark:bg-[#172641] dark:text-white">
                  <Briefcase className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="flex items-center gap-2">
                  <h3 id="dashboard-job-alerts" className="font-display text-base sm:text-lg font-semibold text-[#161D1A] dark:text-white">
                    New job alerts
                  </h3>
                  <span className="rounded-full bg-[#F5F7F6] px-2 py-0.5 text-xs font-medium text-[#7C8781] dark:bg-[#172641] dark:text-[#A8B6CC]">
                    {jobs.length}
                  </span>
                </div>
              </div>
              <Link href="/jobs" className="inline-flex items-center gap-1 text-xs sm:text-sm font-medium text-[#7C8781] hover:text-[#161D1A] dark:text-[#A8B6CC] dark:hover:text-white whitespace-nowrap">
                View all <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {jobs.length > 0 ? (
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {jobs.slice(0, 4).map((job) => (
                  <div
                    key={job.id || job.slug}
                    className="flex flex-col rounded-[1.125rem] border border-[#E4E9E7] bg-[#F5F7F6] p-4 dark:border-[#263754] dark:bg-[#172641]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <VerificationBadge verified={Boolean(job.official_application_url || job.official_apply_url || job.source_website_url)} />
                      <span className="font-mono text-[11px] uppercase text-[#7C8781] dark:text-[#A8B6CC]">
                        {String(job.category || "NOTICE").split("_")[0]}
                      </span>
                    </div>
                    <h4 className="mt-3 font-display text-[15px] font-semibold leading-snug text-[#161D1A] dark:text-white line-clamp-2">
                      {job.title}
                    </h4>
                    <p className="mt-1 text-xs text-[#7C8781] dark:text-[#A8B6CC] truncate">
                      {job.organization_name || "Official Recruitment Board"}
                    </p>
                    <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                      <span className="rounded-full bg-[#F4C542]/20 px-2.5 py-1 text-[11px] font-medium text-[#161D1A] dark:bg-amber-950/60 dark:text-amber-200">
                        {job.application_end_date
                          ? `Last date: ${new Date(job.application_end_date).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}`
                          : "Check official date"}
                      </span>
                      <Link
                        href={`/jobs/${job.slug}`}
                        className="rounded-[1.125rem] bg-white px-3 py-1.5 text-xs font-medium text-[#161D1A] shadow-[0_1px_2px_rgba(22,29,26,0.05)] hover:bg-[#EDF0EF] transition-colors dark:bg-[#111D38] dark:text-white dark:hover:bg-[#1E3154]"
                      >
                        View job
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-4 rounded-[1.125rem] border border-[#E4E9E7] bg-[#F5F7F6] p-5 text-center dark:border-[#263754] dark:bg-[#172641]">
                <p className="text-sm font-medium text-[#161D1A] dark:text-white">
                  {loading
                    ? "Checking for new verified jobs…"
                    : jobFeedUnavailable
                      ? "Job notifications could not load right now"
                      : "No new job notifications available right now"}
                </p>
                <p className="mt-1 text-xs text-[#7C8781] dark:text-[#A8B6CC]">
                  Tap Browse jobs to explore all open notifications or check official portals.
                </p>
                <Link
                  href="/jobs"
                  className="mt-3 inline-flex items-center gap-1.5 rounded-[1.125rem] bg-[#3B82F6] px-4 py-2 text-xs font-medium text-white hover:bg-blue-600 transition-colors"
                >
                  Browse jobs
                </Link>
              </div>
            )}
          </section>

          {/* Upcoming Exams (Horizontal Scroll Strip) */}
          <section aria-labelledby="dashboard-exam-timetable" className="rounded-[1.125rem] border border-[#E4E9E7] bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(22,29,26,0.05),0_1px_1px_rgba(22,29,26,0.03)] dark:border-[#263754] dark:bg-[#111D38]">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#F5F7F6] text-[#161D1A] dark:bg-[#172641] dark:text-white">
                  <CalendarClock className="h-4 w-4" aria-hidden="true" />
                </span>
                <h3 id="dashboard-exam-timetable" className="font-display text-base sm:text-lg font-semibold text-[#161D1A] dark:text-white">
                  Upcoming exams
                </h3>
              </div>
              <Link href="/student/calendar" className="inline-flex items-center gap-1 text-xs sm:text-sm font-medium text-[#7C8781] hover:text-[#161D1A] dark:text-[#A8B6CC] dark:hover:text-white whitespace-nowrap">
                Full calendar <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {upcomingExamEvents.length > 0 ? (
              <div className="mt-4 flex gap-3.5 overflow-x-auto pb-2">
                {upcomingExamEvents.map((event) => (
                  <div key={event.id} className="flex w-56 shrink-0 flex-col rounded-[1.125rem] border border-[#E4E9E7] bg-[#F5F7F6] p-4 dark:border-[#263754] dark:bg-[#172641]">
                    <div className="flex items-center justify-between">
                      <span className="grid h-8 w-8 place-items-center rounded-lg bg-white text-[#7C8781] dark:bg-[#111D38] dark:text-blue-300">
                        <CalendarDays className="h-4 w-4" />
                      </span>
                      <VerificationBadge verified />
                    </div>
                    <h4 className="mt-3 font-display text-sm font-semibold leading-snug text-[#161D1A] dark:text-white line-clamp-2">
                      {event.title}
                    </h4>
                    <p className="mt-1 text-[11px] text-[#7C8781] dark:text-[#A8B6CC] truncate">
                      {String(event.event_type || "Exam").replace(/_/g, " ")}{event.location ? ` · ${event.location}` : ""}
                    </p>
                    <p className="mt-3 font-mono text-xs font-medium text-[#161D1A] dark:text-slate-200">
                      {new Date(event.event_date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                    </p>
                  </div>
                ))}
              </div>
            ) : registeredExams.length > 0 ? (
              <div className="mt-4 flex gap-3.5 overflow-x-auto pb-2">
                {registeredExams.slice(0, 4).map((registration, index) => (
                  <div key={registration.id || index} className="flex w-56 shrink-0 flex-col rounded-[1.125rem] border border-[#E4E9E7] bg-[#F5F7F6] p-4 dark:border-[#263754] dark:bg-[#172641]">
                    <div className="flex items-center justify-between">
                      <span className="grid h-8 w-8 place-items-center rounded-lg bg-white text-[#3B82F6] dark:bg-[#111D38]">
                        <Calendar className="h-4 w-4" />
                      </span>
                      <VerificationBadge verified />
                    </div>
                    <h4 className="mt-3 font-display text-sm font-semibold leading-snug text-[#161D1A] dark:text-white line-clamp-2">
                      {registration.examination?.name || "Registered examination"}
                    </h4>
                    <p className="mt-1 text-[11px] text-[#7C8781] dark:text-[#A8B6CC] truncate">
                      {registration.examination?.code || "Schedule details"}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-4 rounded-[1.125rem] border border-[#E4E9E7] bg-[#F5F7F6] p-5 text-xs text-[#7C8781] dark:border-[#263754] dark:bg-[#172641] dark:text-[#A8B6CC]">
                Add an exam from the catalog to see its upcoming timetable here.
              </div>
            )}
          </section>

          {/* Results to Check */}
          <section aria-labelledby="dashboard-results" className="rounded-[1.125rem] border border-[#E4E9E7] bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(22,29,26,0.05),0_1px_1px_rgba(22,29,26,0.03)] dark:border-[#263754] dark:bg-[#111D38]">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#F5F7F6] text-[#161D1A] dark:bg-[#172641] dark:text-white">
                  <FileCheck2 className="h-4 w-4" aria-hidden="true" />
                </span>
                <h3 id="dashboard-results" className="font-display text-base sm:text-lg font-semibold text-[#161D1A] dark:text-white">
                  Results to check
                </h3>
              </div>
              <Link href="/results" className="inline-flex items-center gap-1 text-xs sm:text-sm font-medium text-[#7C8781] hover:text-[#161D1A] dark:text-[#A8B6CC] dark:hover:text-white whitespace-nowrap">
                View all <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="mt-3 divide-y divide-[#E4E9E7] dark:divide-[#263754]">
              {resultNotices.length > 0 ? resultNotices.map((notice) => (
                <div key={notice.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-3.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#161D1A] dark:text-white">{notice.title || "Result announcement"}</p>
                    <p className="mt-0.5 text-xs text-[#7C8781] dark:text-[#A8B6CC]">
                      Official update · <span className="font-mono">{notice.created_at ? new Date(notice.created_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "Recent"}</span>
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <VerificationBadge verified />
                    <Link href="/results" className="inline-flex items-center gap-1 text-xs font-medium text-[#3B82F6] hover:text-[#161D1A] dark:hover:text-white">
                      Open official result <ExternalLink className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              )) : resultDateEvents.length > 0 ? resultDateEvents.map((event) => (
                <div key={event.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-3.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#161D1A] dark:text-white">{event.title}</p>
                    <p className="mt-0.5 text-xs text-[#7C8781] dark:text-[#A8B6CC]">
                      Result date · <span className="font-mono">{new Date(event.event_date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}</span>
                    </p>
                  </div>
                  <Link href="/results" className="inline-flex items-center gap-1 text-xs font-medium text-[#3B82F6] hover:underline shrink-0">
                    Open official result <ExternalLink className="h-3 w-3" />
                  </Link>
                </div>
              )) : (
                <p className="py-5 text-xs text-[#7C8781] dark:text-[#A8B6CC]">New result announcements will appear here.</p>
              )}
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN (1/3): Calendar & Selected Date Events */}
        <div className="space-y-5 min-w-0">
          <section aria-labelledby="dashboard-calendar" className="rounded-[1.125rem] border border-[#E4E9E7] bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(22,29,26,0.05),0_1px_1px_rgba(22,29,26,0.03)] dark:border-[#263754] dark:bg-[#111D38]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#F5F7F6] text-[#161D1A] dark:bg-[#172641] dark:text-white">
                  <Calendar className="h-4 w-4" aria-hidden="true" />
                </span>
                <h3 id="dashboard-calendar" className="font-display text-base sm:text-lg font-semibold text-[#161D1A] dark:text-white">
                  {monthLabel}
                </h3>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => { setMonth(new Date(year, monthIndex - 1, 1)); setSelectedDay(null); }}
                  aria-label="Previous month"
                  className="grid h-8 w-8 place-items-center rounded-lg text-[#7C8781] hover:bg-[#F5F7F6] hover:text-[#161D1A] dark:text-[#A8B6CC] dark:hover:bg-[#172641] dark:hover:text-white"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => { setMonth(new Date(year, monthIndex + 1, 1)); setSelectedDay(null); }}
                  aria-label="Next month"
                  className="grid h-8 w-8 place-items-center rounded-lg text-[#7C8781] hover:bg-[#F5F7F6] hover:text-[#161D1A] dark:text-[#A8B6CC] dark:hover:bg-[#172641] dark:hover:text-white"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-7 text-center text-[10px] font-medium uppercase tracking-wide text-[#7C8781] dark:text-[#A8B6CC] mb-1">
              {["S", "M", "T", "W", "T", "F", "S"].map((day, index) => (
                <span key={`${day}-${index}`} className="py-1">{day}</span>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1 text-center">
              {cells.map((cell) => {
                if (!cell.day) return <span key={cell.key} className="h-8" />;
                const dayEvents = eventsForDay(cell.day);
                const hasExam = dayEvents.some((event) => ["EXAM_DATE", "ADMIT_CARD"].includes(String(event.event_type || "").toUpperCase()));
                const hasDeadline = dayEvents.some((event) => String(event.event_type || "").toUpperCase().includes("APPLICATION"));
                const hasResult = dayEvents.some((event) => String(event.event_type || "").toUpperCase().includes("RESULT"));
                const selected = selectedDay === cell.day;
                return (
                  <button
                    key={cell.key}
                    type="button"
                    onClick={() => setSelectedDay(cell.day)}
                    aria-label={`${cell.day} ${monthLabel}${dayEvents.length ? `, ${dayEvents.map((event) => event.title).join(", ")}` : ""}`}
                    className={`relative h-8 rounded-xl text-xs font-medium tabular-nums transition-colors ${
                      selected
                        ? "bg-[#3B82F6] text-white font-semibold"
                        : "bg-[#F5F7F6] text-[#161D1A] hover:bg-[#EDF0EF] dark:bg-[#172641] dark:text-slate-200 dark:hover:bg-[#1E3154]"
                    }`}
                  >
                    {cell.day}
                    {(hasExam || hasDeadline || hasResult) && (
                      <span className="absolute bottom-0.5 left-1/2 flex -translate-x-1/2 gap-0.5">
                        {hasExam && <i className={`w-1 h-1 rounded-full ${selected ? "bg-white" : "bg-[#3B82F6]"}`} />}
                        {hasDeadline && <i className={`w-1 h-1 rounded-full ${selected ? "bg-white/80" : "bg-[#F4C542]"}`} />}
                        {hasResult && <i className={`w-1 h-1 rounded-full ${selected ? "bg-white/80" : "bg-green-500"}`} />}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-[#7C8781] dark:text-[#A8B6CC]">
              <span className="inline-flex items-center gap-1"><i className="w-1.5 h-1.5 rounded-full bg-[#3B82F6]" />Exam</span>
              <span className="inline-flex items-center gap-1"><i className="w-1.5 h-1.5 rounded-full bg-[#F4C542]" />Deadline</span>
              <span className="inline-flex items-center gap-1"><i className="w-1.5 h-1.5 rounded-full bg-green-500" />Result</span>
            </div>

            <div className="mt-4 border-t border-[#E4E9E7] pt-4 dark:border-[#263754]">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-semibold text-[#161D1A] dark:text-white">
                  {selectedDay ? `${selectedDay} ${monthLabel}` : "Selected date"}
                </p>
                {selectedDay && (
                  <span className="rounded-full bg-[#F5F7F6] px-2 py-0.5 text-[11px] font-medium text-[#7C8781] dark:bg-[#172641] dark:text-[#A8B6CC]">
                    {eventsForDay(selectedDay).length} events
                  </span>
                )}
              </div>

              {selectedDay ? (
                eventsForDay(selectedDay).length > 0 ? (
                  <div className="space-y-2">
                    {eventsForDay(selectedDay).map((event) => (
                      <div key={event.id} className="rounded-[1.125rem] bg-[#F5F7F6] p-3 dark:bg-[#172641]">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-medium uppercase tracking-wide text-[#7C8781] dark:text-[#A8B6CC]">
                            {String(event.event_type || "Event").replace(/_/g, " ")}
                          </span>
                          <VerificationBadge verified />
                        </div>
                        <p className="mt-1 truncate text-xs font-medium text-[#161D1A] dark:text-white">{event.title}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-[1.125rem] bg-[#F5F7F6] p-4 text-center dark:bg-[#172641]">
                    <p className="text-xs font-medium text-[#161D1A] dark:text-white">No events on this date</p>
                    <p className="mt-1 text-[11px] text-[#7C8781] dark:text-[#A8B6CC]">
                      Pick another date or check the full calendar for upcoming dates and deadlines.
                    </p>
                    <Link
                      href="/student/calendar"
                      className="mt-3 inline-flex items-center justify-center rounded-[1.125rem] border border-[#E4E9E7] bg-white px-3.5 py-1.5 text-xs font-medium text-[#161D1A] hover:bg-[#EDF0EF] dark:border-[#263754] dark:bg-[#111D38] dark:text-white"
                    >
                      View full calendar
                    </Link>
                  </div>
                )
              ) : (
                <p className="text-xs text-[#7C8781] dark:text-[#A8B6CC]">Select a date on the calendar to inspect scheduled events.</p>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
