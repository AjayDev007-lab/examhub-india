"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Briefcase, Calendar, ChevronRight } from "lucide-react";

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
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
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

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">Welcome back{firstName ? `, ${firstName}` : ""}</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">New notices and the next dates that matter.</p>
        </div>
        <Link href="/student/my-exams" className="hidden sm:inline-flex items-center gap-1 text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline">My exams <ArrowRight className="w-3.5 h-3.5" /></Link>
      </div>

      <section aria-labelledby="dashboard-job-alerts" className="rounded-2xl border border-blue-200 dark:border-blue-900 bg-gradient-to-r from-blue-50 to-white dark:from-blue-950/70 dark:to-slate-900 px-4 py-3 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-8 h-8 shrink-0 rounded-xl bg-blue-600 text-white flex items-center justify-center"><Briefcase className="w-4 h-4" /></span>
            <div className="min-w-0">
              <div className="flex items-center gap-2"><h3 id="dashboard-job-alerts" className="text-sm font-black text-slate-900 dark:text-white">New job notifications</h3><span className="text-[10px] font-bold text-blue-700 dark:text-blue-300">{jobs.length} latest</span></div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Verified opportunities and application deadlines</p>
            </div>
          </div>
          <Link href="/jobs" className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 dark:text-blue-300 whitespace-nowrap">All jobs <ArrowRight className="w-3.5 h-3.5" /></Link>
        </div>
        {jobs.length > 0 ? (
          <div className="mt-2 grid sm:grid-cols-2 gap-x-4">
            {jobs.slice(0, 2).map((job) => (
              <Link key={job.id || job.slug} href={`/jobs/${job.slug}`} className="min-w-0 border-t border-blue-100 dark:border-blue-900/70 py-2 flex items-center justify-between gap-3 hover:text-blue-700 dark:hover:text-blue-300">
                <span className="min-w-0"><span className="block text-xs font-bold truncate text-slate-800 dark:text-slate-100">{job.title}</span><span className="block text-[10px] text-slate-500 truncate">{job.organization_name}{job.application_end_date ? ` · Closes ${new Date(job.application_end_date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}` : ""}</span></span>
                <ChevronRight className="w-4 h-4 shrink-0 text-blue-500" />
              </Link>
            ))}
          </div>
        ) : (
          <div className="mt-2 border-t border-blue-100 dark:border-blue-900/70 pt-2 text-[11px] text-slate-500 dark:text-slate-400">
            {loading ? "Checking for new verified jobs…" : jobFeedUnavailable ? "Job notifications could not load right now. Try again later or view all jobs." : "No verified job notifications are available right now."}
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-3 items-stretch">
        <section aria-labelledby="dashboard-exam-timetable" className="xl:col-span-4 min-w-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
          <div className="flex items-start justify-between gap-2 mb-2">
            <div><p className="text-[10px] font-black uppercase tracking-wider text-blue-600 dark:text-blue-400">What’s next?</p><h3 id="dashboard-exam-timetable" className="text-sm font-black text-slate-900 dark:text-white">Exam timetable</h3></div>
            <Link href="/student/calendar" className="text-[10px] font-bold text-blue-600 dark:text-blue-400 whitespace-nowrap">Full calendar →</Link>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {upcomingExamEvents.length > 0 ? upcomingExamEvents.map((event) => (
              <div key={event.id} className="py-2 flex items-center gap-2.5">
                <div className="w-10 h-10 shrink-0 rounded-lg bg-blue-50 dark:bg-blue-950/70 flex flex-col items-center justify-center text-blue-700 dark:text-blue-300"><span className="text-[9px] font-bold uppercase">{new Date(event.event_date).toLocaleDateString("en-IN", { month: "short" })}</span><span className="text-sm font-black leading-none">{new Date(event.event_date).getDate()}</span></div>
                <div className="min-w-0"><p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">{event.title}</p><p className="text-[10px] text-slate-500 truncate">{String(event.event_type || "Exam").replace(/_/g, " ")}{event.location ? ` · ${event.location}` : ""}</p></div>
              </div>
            )) : registeredExams.length > 0 ? registeredExams.slice(0, 3).map((registration, index) => (
              <div key={registration.id || index} className="py-2 flex items-center gap-2.5"><span className="w-10 h-10 shrink-0 rounded-lg bg-blue-50 dark:bg-blue-950/70 flex items-center justify-center text-blue-600"><Calendar className="w-4 h-4" /></span><div className="min-w-0"><p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">{registration.examination?.name || "Registered examination"}</p><p className="text-[10px] text-slate-500 truncate">{registration.examination?.code || "Schedule details"}</p></div></div>
            )) : <p className="py-5 text-xs text-slate-500">Add an exam to see its timetable here.</p>}
          </div>
          <Link href="/student/my-exams" className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 dark:text-blue-400">Manage my exams <ArrowRight className="w-3 h-3" /></Link>
        </section>

        <section aria-labelledby="dashboard-results" className="xl:col-span-3 min-w-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
          <div className="flex items-start justify-between gap-2 mb-2">
            <div><p className="text-[10px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">New announcements</p><h3 id="dashboard-results" className="text-sm font-black text-slate-900 dark:text-white">Results to check</h3></div>
            <Link href="/results" className="text-[10px] font-bold text-blue-600 dark:text-blue-400 whitespace-nowrap">All results →</Link>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {resultNotices.length > 0 ? resultNotices.map((notice) => (
              <Link key={notice.id} href="/results" className="block py-2 hover:text-blue-600"><p className="text-xs font-bold text-slate-800 dark:text-slate-100 line-clamp-2">{notice.title || "Result announcement"}</p><p className="mt-0.5 text-[10px] text-slate-500 line-clamp-1">{notice.created_at ? new Date(notice.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "Official update"} · View result details</p></Link>
            )) : resultDateEvents.length > 0 ? resultDateEvents.map((event) => (
              <Link key={event.id} href="/results" className="block py-2 hover:text-blue-600"><p className="text-xs font-bold text-slate-800 dark:text-slate-100 line-clamp-2">{event.title}</p><p className="mt-0.5 text-[10px] text-slate-500">{new Date(event.event_date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })} · Result date</p></Link>
            )) : <p className="py-5 text-xs text-slate-500">New result announcements will appear here.</p>}
          </div>
          <Link href="/results" className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-400">Check a result <ArrowRight className="w-3 h-3" /></Link>
        </section>

        <section aria-labelledby="dashboard-calendar" className="xl:col-span-5 min-w-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div><p className="text-[10px] font-black uppercase tracking-wider text-purple-600 dark:text-purple-400">Plan ahead</p><h3 id="dashboard-calendar" className="text-sm font-black text-slate-900 dark:text-white">Exam & result calendar</h3></div>
            <div className="flex items-center gap-2"><button type="button" onClick={() => { setMonth(new Date(year, monthIndex - 1, 1)); setSelectedDay(null); }} aria-label="Previous month" className="w-7 h-7 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800">‹</button><span className="min-w-[100px] text-center text-[11px] font-bold text-slate-700 dark:text-slate-200">{monthLabel}</span><button type="button" onClick={() => { setMonth(new Date(year, monthIndex + 1, 1)); setSelectedDay(null); }} aria-label="Next month" className="w-7 h-7 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800">›</button></div>
          </div>
          <div className="grid grid-cols-7 text-center text-[9px] font-bold text-slate-400 mb-1">{["S", "M", "T", "W", "T", "F", "S"].map((day, index) => <span key={`${day}-${index}`} className="py-1">{day}</span>)}</div>
          <div className="grid grid-cols-7 gap-y-1 text-center">
            {cells.map((cell) => {
              if (!cell.day) return <span key={cell.key} className="h-7" />;
              const dayEvents = eventsForDay(cell.day);
              const hasExam = dayEvents.some((event) => ["EXAM_DATE", "ADMIT_CARD"].includes(String(event.event_type || "").toUpperCase()));
              const hasDeadline = dayEvents.some((event) => String(event.event_type || "").toUpperCase().includes("APPLICATION"));
              const hasResult = dayEvents.some((event) => String(event.event_type || "").toUpperCase().includes("RESULT"));
              const selected = selectedDay === cell.day;
              return <button key={cell.key} type="button" onClick={() => setSelectedDay(cell.day)} aria-label={`${cell.day} ${monthLabel}${dayEvents.length ? `, ${dayEvents.map((event) => event.title).join(", ")}` : ""}`} className={`relative h-7 rounded-md text-[10px] ${selected ? "bg-blue-600 text-white font-black" : "text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"}`}>
                {cell.day}{(hasExam || hasDeadline || hasResult) && <span className="absolute bottom-0.5 left-1/2 flex -translate-x-1/2 gap-0.5">{hasExam && <i className="w-1 h-1 rounded-full bg-blue-500" />}{hasDeadline && <i className="w-1 h-1 rounded-full bg-amber-500" />}{hasResult && <i className="w-1 h-1 rounded-full bg-emerald-500" />}</span>}
              </button>;
            })}
          </div>
          <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[9px] text-slate-500"><span className="inline-flex items-center gap-1"><i className="w-1.5 h-1.5 rounded-full bg-blue-500" />Exam</span><span className="inline-flex items-center gap-1"><i className="w-1.5 h-1.5 rounded-full bg-amber-500" />Deadline</span><span className="inline-flex items-center gap-1"><i className="w-1.5 h-1.5 rounded-full bg-emerald-500" />Result</span></div>
          <div className="mt-2 min-h-8 border-t border-slate-100 dark:border-slate-800 pt-2 text-[10px] text-slate-600 dark:text-slate-300">{selectedDay ? eventsForDay(selectedDay).length ? eventsForDay(selectedDay).map((event) => <div key={event.id} className="truncate"><span className="font-bold">{event.title}</span> · {String(event.event_type || "Event").replace(/_/g, " ")}</div>) : "No saved exam, result, or deadline on this date." : "Select a marked date to see its details."}</div>
          <Link href="/student/calendar" className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 dark:text-blue-400">Open full calendar <ArrowRight className="w-3 h-3" /></Link>
        </section>
      </div>
    </div>
  );
}
