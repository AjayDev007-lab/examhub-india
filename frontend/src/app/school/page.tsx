"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { 
  GraduationCap, BookOpen, Award, FileText, Calendar, Search, 
  ChevronRight, ExternalLink, ShieldCheck, CheckCircle2, Clock, 
  Sparkles, Download, Layers, ArrowRight, Eye, Bookmark, Filter,
  Play, Video, HelpCircle
} from "lucide-react";
import { fetchApi } from "@/lib/api";
import { initialSchoolChapters, SchoolChapterResource } from "@/lib/platformData";
import { VerificationBadge } from "@/components/DesignSystem";

export default function SchoolEducationHomePage() {
  const [boards, setBoards] = useState<any[]>([]);
  const [results, setResults] = useState<any[]>([]);
  const [textbooks, setTextbooks] = useState<any[]>([]);
  const [chapters, setChapters] = useState<SchoolChapterResource[]>(initialSchoolChapters);
  const [selectedBoardFilter, setSelectedBoardFilter] = useState<string>("ALL");
  const [loading, setLoading] = useState(true);
  const [selectedClass, setSelectedClass] = useState<"ALL" | "10" | "11" | "12">("ALL");

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const [resBoards, resResults, resBooks, resChapters] = await Promise.all([
        fetchApi("/api/school/boards").catch(() => ({ boards: [] })),
        fetchApi("/api/school/results").catch(() => ({ results: [] })),
        fetchApi("/api/school/books").catch(() => ({ books: [] })),
        fetchApi("/api/school/chapters").catch(() => ({ chapters: initialSchoolChapters }))
      ]);
      setBoards(resBoards.boards || []);
      setResults(resResults.results || []);
      setTextbooks(resBooks.books || []);
      if (resChapters?.chapters && resChapters.chapters.length > 0) {
        setChapters(resChapters.chapters);
      }
    } catch (err) {
      console.error("Failed to load school data:", err);
    } finally {
      setLoading(false);
    }
  }

  const filteredChapters = chapters.filter(c => {
    if (selectedClass !== "ALL" && c.class_level !== selectedClass) return false;
    if (selectedBoardFilter !== "ALL" && c.board_code !== selectedBoardFilter) return false;
    return true;
  });

  const filteredResults = selectedClass === "ALL" 
    ? results 
    : results.filter((r) => r.class_level === selectedClass);

  const filteredBooks = selectedClass === "ALL" 
    ? textbooks 
    : textbooks.filter((b) => b.class_level === selectedClass);

  return (
    <div className="min-h-screen bg-[#EDF0EF] dark:bg-slate-950 font-body text-[#161D1A] dark:text-slate-100 pb-20">
      {/* 1. STUDIO HEADER */}
      <div className="mx-auto max-w-[1180px] px-4 sm:px-6 lg:px-8 pt-8 pb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-[#7C8781] dark:text-slate-400">
              Library · Classes 10, 11 &amp; 12
            </p>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#161D1A] dark:text-white">
              Study Resources
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-2 rounded-[1.125rem] border border-[#E4E9E7] dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs sm:text-sm text-[#7C8781] dark:text-slate-300 shadow-card">
              <Bookmark className="w-4 h-4 text-[#3B82F6]" />
              <span className="font-mono tabular-nums font-medium text-[#161D1A] dark:text-white">
                {chapters.length + textbooks.length}
              </span>
              <span>indexed</span>
            </div>
            <Link
              href="/university"
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#E4E9E7] dark:border-slate-700 bg-white dark:bg-slate-900 px-4 text-xs sm:text-sm font-medium text-[#161D1A] dark:text-slate-100 shadow-card hover:bg-[#F5F7F6] dark:hover:bg-slate-800 transition-colors"
            >
              <Layers className="w-4 h-4 text-[#7C8781]" />
              <span>University Papers</span>
            </Link>
            <Link
              href="/school/books"
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#3B82F6] px-4 text-xs sm:text-sm font-semibold text-white shadow-cta hover:bg-[#2563EB] transition-colors"
            >
              <BookOpen className="w-4 h-4" />
              <span>Browse Textbooks</span>
            </Link>
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-[1180px] px-4 sm:px-6 lg:px-8 space-y-8">
        {/* HERO BENTO: Featured Collection + Live Library Breakdown */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-8 rounded-[1.125rem] bg-white dark:bg-slate-900 border border-[#E4E9E7] dark:border-slate-800 p-6 sm:p-7 shadow-card flex flex-col justify-between">
            <div className="flex items-start justify-between gap-6">
              <div className="max-w-xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#3B82F6]/10 px-2.5 py-1 text-xs font-medium text-[#3B82F6]">
                    <Sparkles className="w-3.5 h-3.5" />
                    Official Curriculum Directory
                  </span>
                  <VerificationBadge verified={true} label="NCERT &amp; State SCERTs" />
                </div>
                <h2 className="mt-4 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#161D1A] dark:text-white leading-tight">
                  Board exam study kits, NCERT textbooks &amp; chapter guides
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#7C8781] dark:text-slate-400">
                  Direct access to authorized Class 10, 11 &amp; 12 NCERT/SCERT textbooks, chapter video notes, board result dates, and previous year question papers.
                </p>
                <div className="mt-5 flex flex-wrap items-center gap-2.5">
                  <Link
                    href="/school/books"
                    className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#161D1A] dark:bg-white px-4 text-xs sm:text-sm font-medium text-white dark:text-[#161D1A] hover:opacity-90 transition-opacity"
                  >
                    <span>Browse textbooks</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/school/syllabus"
                    className="inline-flex h-10 items-center rounded-xl border border-[#E4E9E7] dark:border-slate-700 bg-white dark:bg-slate-800 px-4 text-xs sm:text-sm font-medium text-[#161D1A] dark:text-slate-100 hover:bg-[#F5F7F6] dark:hover:bg-slate-700 transition-colors"
                  >
                    See syllabus map
                  </Link>
                  <Link
                    href="/school/question-papers"
                    className="inline-flex h-10 items-center rounded-xl border border-[#E4E9E7] dark:border-slate-700 bg-[#F5F7F6] dark:bg-slate-800 px-4 text-xs sm:text-sm font-medium text-[#161D1A] dark:text-slate-100 hover:bg-[#EDF0EF] dark:hover:bg-slate-700 transition-colors"
                  >
                    Previous Papers
                  </Link>
                </div>
              </div>

              <div className="hidden md:flex shrink-0 flex-col items-center justify-center h-40 w-40 rounded-[1.125rem] border border-[#E4E9E7] dark:border-slate-800 bg-[#F5F7F6] dark:bg-slate-800 p-4 text-center">
                <div className="grid h-14 w-14 place-items-center rounded-2xl bg-[#3B82F6]/10 text-[#3B82F6] mb-2">
                  <GraduationCap className="w-7 h-7" />
                </div>
                <p className="font-display text-sm font-semibold text-[#161D1A] dark:text-white">Classes 10–12</p>
                <p className="text-[11px] text-[#7C8781] mt-0.5">Free Open Access</p>
              </div>
            </div>
          </div>

          {/* Live Library Breakdown Card */}
          <div className="lg:col-span-4 rounded-[1.125rem] bg-white dark:bg-slate-900 border border-[#E4E9E7] dark:border-slate-800 p-6 shadow-card flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-[#7C8781] dark:text-slate-400">
                Resources in library
              </p>
              <div className="mt-2.5 flex items-baseline gap-2">
                <p className="font-display text-4xl font-bold tracking-tight text-[#161D1A] dark:text-white tabular-nums">
                  {loading ? "—" : chapters.length + textbooks.length + boards.length + results.length}
                </p>
                <span className="rounded-full bg-green-50 dark:bg-green-950/60 px-2 py-0.5 text-xs font-medium text-green-600 dark:text-green-400">
                  Live index
                </span>
              </div>
              <p className="mt-1 text-xs text-[#7C8781] dark:text-slate-400">
                chapters, textbooks, boards &amp; result links
              </p>
            </div>

            <div className="mt-5 space-y-2.5 border-t border-[#E4E9E7] dark:border-slate-800 pt-4">
              <div className="flex items-center justify-between text-xs sm:text-sm">
                <span className="flex items-center gap-2 text-[#7C8781] dark:text-slate-400">
                  <span className="h-2 w-2 rounded-full bg-[#3B82F6]" /> Chapter Guides
                </span>
                <span className="font-mono font-medium tabular-nums text-[#161D1A] dark:text-white">{chapters.length}</span>
              </div>
              <div className="flex items-center justify-between text-xs sm:text-sm">
                <span className="flex items-center gap-2 text-[#7C8781] dark:text-slate-400">
                  <span className="h-2 w-2 rounded-full bg-green-500" /> Official Textbooks
                </span>
                <span className="font-mono font-medium tabular-nums text-[#161D1A] dark:text-white">{textbooks.length}</span>
              </div>
              <div className="flex items-center justify-between text-xs sm:text-sm">
                <span className="flex items-center gap-2 text-[#7C8781] dark:text-slate-400">
                  <span className="h-2 w-2 rounded-full bg-[#F4C542]" /> Education Boards
                </span>
                <span className="font-mono font-medium tabular-nums text-[#161D1A] dark:text-white">{boards.length}</span>
              </div>
            </div>
          </div>
        </section>

        {/* CLASS FILTER TABS + QUICK PORTAL LINKS */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="inline-flex flex-wrap rounded-[1.125rem] bg-[#F5F7F6] dark:bg-slate-900 border border-[#E4E9E7] dark:border-slate-800 p-1 gap-1">
            {[
              { id: "ALL", label: "All Classes" },
              { id: "10", label: "Class 10" },
              { id: "11", label: "Class 11" },
              { id: "12", label: "Class 12" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedClass(tab.id as any)}
                className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                  selectedClass === tab.id
                    ? "bg-white dark:bg-slate-800 text-[#161D1A] dark:text-white shadow-card font-semibold"
                    : "text-[#7C8781] dark:text-slate-400 hover:text-[#161D1A] dark:hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[
              { label: "Board Results", href: "/school/results" },
              { label: "All 28+ Boards", href: "/school/boards" },
              { label: "Syllabus", href: "/school/syllabus" },
              { label: "Question Papers", href: "/school/question-papers" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex items-center gap-1 rounded-full border border-[#E4E9E7] dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-[#7C8781] dark:text-slate-300 hover:text-[#161D1A] dark:hover:text-white transition-colors"
              >
                <span>{item.label}</span>
                <ChevronRight className="w-3 h-3" />
              </Link>
            ))}
          </div>
        </div>

        {/* Independent Student Guide Notice */}
        <div className="rounded-[1.125rem] bg-[#F5F7F6] dark:bg-slate-900 border border-[#E4E9E7] dark:border-slate-800 p-4 text-xs text-[#7C8781] dark:text-slate-400 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-[#3B82F6] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-semibold text-[#161D1A] dark:text-white">Independent Study &amp; School Resource Guide</p>
            <p className="leading-relaxed">
              ExamHub India is an independent educational guide providing links to official board notifications, curriculum resources, and authorized digital textbooks (NCERT/State boards). We do not issue official mark sheets, admit cards, or conduct examinations.
            </p>
          </div>
        </div>

        {/* 2.5 INTERACTIVE CHAPTER-WISE STUDY CENTER & VIDEO CLASSES */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[#E4E9E7] dark:border-slate-800 pb-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#3B82F6]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#3B82F6] mb-1.5">
                <Sparkles className="w-3 h-3" />
                Curriculum Learning Suite
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#161D1A] dark:text-white flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-[#3B82F6]" />
                <span>Chapter-Wise Study Center</span>
              </h2>
              <p className="text-xs text-[#7C8781] dark:text-slate-400 mt-0.5">
                Chapter video lessons, NCERT notes summaries, formulas, and practice quizzes.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 self-start sm:self-auto">
              {[
                { id: "ALL", label: "All Boards" },
                { id: "CBSE", label: "CBSE" },
                { id: "ICSE", label: "ICSE" },
                { id: "TNSB", label: "Tamil Nadu" },
                { id: "KSEEB", label: "Karnataka" }
              ].map(b => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setSelectedBoardFilter(b.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                    selectedBoardFilter === b.id
                      ? "border-[#3B82F6]/30 bg-[#3B82F6]/10 text-[#3B82F6] font-semibold"
                      : "border-[#E4E9E7] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#7C8781] dark:text-slate-300 hover:text-[#161D1A] dark:hover:text-white"
                  }`}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>

          {filteredChapters.length === 0 ? (
            <div className="rounded-[1.125rem] border border-[#E4E9E7] dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-xs text-[#7C8781] dark:text-slate-400 shadow-card">
              No chapter guides matched this class or board filter.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredChapters.map(ch => (
              <div
                key={ch.id}
                className="bg-white dark:bg-slate-900 rounded-[1.125rem] p-5 border border-[#E4E9E7] dark:border-slate-800 shadow-card hover:border-[#3B82F6]/40 transition-colors flex flex-col justify-between space-y-4 group"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-[#3B82F6] text-[11px] font-medium">
                      {ch.board_code} · Class {ch.class_level}
                    </span>
                    <span className="text-[11px] font-medium text-[#7C8781] dark:text-slate-400 truncate">
                      {ch.subject}
                    </span>
                  </div>

                  <div>
                    <span className="font-mono text-[11px] font-medium text-[#7C8781] uppercase tracking-wider block">
                      Chapter {ch.chapter_number}
                    </span>
                    <h3 className="mt-0.5 font-display text-base font-semibold text-[#161D1A] dark:text-white group-hover:text-[#3B82F6] transition-colors line-clamp-1">
                      {ch.chapter_title}
                    </h3>
                  </div>

                  <div className="grid grid-cols-3 gap-2 rounded-xl bg-[#F5F7F6] dark:bg-slate-800 p-2.5 text-center text-[11px]">
                    <div>
                      <p className="font-display font-semibold text-[#161D1A] dark:text-white tabular-nums">
                        {ch.video_lessons?.length || 1}
                      </p>
                      <p className="text-[#7C8781]">videos</p>
                    </div>
                    <div className="border-x border-[#E4E9E7] dark:border-slate-700">
                      <p className="font-display font-semibold text-[#161D1A] dark:text-white">Notes</p>
                      <p className="text-[#7C8781]">formulas</p>
                    </div>
                    <div>
                      <p className="font-display font-semibold text-[#161D1A] dark:text-white tabular-nums">
                        {ch.practice_quiz?.length || 3}
                      </p>
                      <p className="text-[#7C8781]">quiz Qs</p>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#E4E9E7] dark:border-slate-800 flex items-center justify-between gap-2">
                  <Link
                    href={`/school/chapter/${ch.id}`}
                    className="flex-1 h-9 px-3 bg-[#161D1A] dark:bg-white hover:opacity-90 text-white dark:text-[#161D1A] rounded-xl text-xs font-medium text-center flex items-center justify-center gap-1.5 transition-opacity"
                  >
                    <span>Start Learning</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>

                  {ch.pdf_notes_url && (
                    <a
                      href={ch.pdf_notes_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-9 w-9 flex items-center justify-center bg-[#F5F7F6] dark:bg-slate-800 hover:bg-[#EDF0EF] dark:hover:bg-slate-700 text-[#161D1A] dark:text-slate-200 border border-[#E4E9E7] dark:border-slate-700 rounded-xl transition-colors shrink-0"
                      title="Download Official NCERT/State PDF"
                    >
                      <Download className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>
            ))}
            </div>
          )}
        </section>

        {/* 3. LATEST RESULT ANNOUNCEMENTS */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-[#E4E9E7] dark:border-slate-800 pb-3">
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#161D1A] dark:text-white flex items-center gap-2">
                <Award className="w-5 h-5 text-[#3B82F6]" />
                <span>Board Result Announcements</span>
              </h2>
              <p className="text-xs text-[#7C8781] dark:text-slate-400 mt-0.5">
                Official result dates and direct links to board gazette result portals.
              </p>
            </div>
            <Link
              href="/school/results"
              className="text-xs font-semibold text-[#3B82F6] hover:underline flex items-center gap-1"
            >
              <span>View All Board Results</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {filteredResults.length === 0 ? (
            <div className="rounded-[1.125rem] border border-[#E4E9E7] dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-xs text-[#7C8781] dark:text-slate-400 shadow-card">
              {loading ? "Loading board result announcements..." : "No board result announcements matched the selected class."}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredResults.slice(0, 6).map((item) => (
              <div
                key={item.id}
                className="bg-white dark:bg-slate-900 rounded-[1.125rem] p-5 border border-[#E4E9E7] dark:border-slate-800 shadow-card flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-[#3B82F6] text-[11px] font-medium">
                      Class {item.class_level} · {item.board_code}
                    </span>
                    <VerificationBadge
                      verified={item.status === "CONFIRMED_OFFICIAL"}
                      label={item.status === "CONFIRMED_OFFICIAL" ? "Official" : "Expected"}
                    />
                  </div>

                  <h3 className="font-display text-sm font-semibold text-[#161D1A] dark:text-white line-clamp-2">
                    {item.exam_name}
                  </h3>

                  <div className="p-3 bg-[#F5F7F6] dark:bg-slate-800 rounded-xl space-y-1 text-xs">
                    <div className="flex justify-between gap-2">
                      <span className="text-[#7C8781] dark:text-slate-400">Target Date</span>
                      <span className="font-mono font-semibold text-[#161D1A] dark:text-slate-200">{item.result_date_display}</span>
                    </div>
                    {item.is_school_level && (
                      <span className="text-[11px] text-[#7C8781] dark:text-slate-400 block">
                        School-level internal annual result
                      </span>
                    )}
                  </div>
                </div>

                <div className="pt-3 mt-3 border-t border-[#E4E9E7] dark:border-slate-800 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-[#7C8781] truncate">
                    {item.board_name}
                  </span>
                  <a
                    href={item.official_result_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-8 px-3 bg-[#3B82F6] hover:bg-[#2563EB] text-white rounded-lg text-xs font-semibold flex items-center gap-1 shrink-0 transition-colors"
                  >
                    <span>Check Result</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            ))}
            </div>
          )}
        </section>

        {/* 4. OFFICIAL TEXTBOOK LIBRARY */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-[#E4E9E7] dark:border-slate-800 pb-3">
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#161D1A] dark:text-white flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-[#3B82F6]" />
                <span>Authorized School Textbooks</span>
              </h2>
              <p className="text-xs text-[#7C8781] dark:text-slate-400 mt-0.5">
                Official digital books from NCERT and State SCERTs. Read online or download legally.
              </p>
            </div>
            <Link
              href="/school/books"
              className="text-xs font-semibold text-[#3B82F6] hover:underline flex items-center gap-1"
            >
              <span>Browse All Textbooks</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {filteredBooks.length === 0 ? (
            <div className="rounded-[1.125rem] border border-[#E4E9E7] dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-xs text-[#7C8781] dark:text-slate-400 shadow-card">
              {loading ? "Loading authorized textbooks..." : "No textbooks matched the selected class."}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {filteredBooks.slice(0, 8).map((book) => (
              <div
                key={book.id}
                className="bg-white dark:bg-slate-900 rounded-[1.125rem] p-5 border border-[#E4E9E7] dark:border-slate-800 shadow-card flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-[#3B82F6] text-[11px] font-medium">
                      Class {book.class_level}
                    </span>
                    {book.stream && book.stream !== "GENERAL" && (
                      <span className="px-2 py-0.5 rounded-full bg-[#F5F7F6] dark:bg-slate-800 text-[#7C8781] text-[11px] font-medium">
                        {book.stream}
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="font-display text-sm font-semibold text-[#161D1A] dark:text-white line-clamp-1">
                      {book.title}
                    </h3>
                    <p className="text-xs text-[#7C8781] dark:text-slate-400 mt-0.5">
                      {book.subject}
                    </p>
                    <p className="text-[11px] text-[#7C8781] line-clamp-1 mt-0.5">
                      {book.publisher}
                    </p>
                  </div>

                  <div className="text-[11px] text-[#7C8781] dark:text-slate-400 bg-[#F5F7F6] dark:bg-slate-800 p-2.5 rounded-xl flex justify-between font-mono">
                    <span>{book.chapters?.length || 10} Chapters</span>
                    <span>{book.file_size_mb} MB</span>
                  </div>
                </div>

                <div className="pt-3 mt-3 border-t border-[#E4E9E7] dark:border-slate-800 flex items-center gap-2">
                  <Link
                    href={`/school/books/reader/${book.id}`}
                    className="flex-1 h-9 px-2.5 bg-[#161D1A] dark:bg-white hover:opacity-90 text-white dark:text-[#161D1A] rounded-xl text-xs font-medium text-center flex items-center justify-center gap-1.5 transition-opacity"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Read Online</span>
                  </Link>

                  <a
                    href={book.official_download_pdf_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-9 w-9 flex items-center justify-center bg-[#F5F7F6] dark:bg-slate-800 hover:bg-[#EDF0EF] dark:hover:bg-slate-700 text-[#161D1A] dark:text-slate-200 border border-[#E4E9E7] dark:border-slate-700 rounded-xl transition-colors"
                    title="Download Official PDF"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}
            </div>
          )}
        </section>

        {/* 5. ALL-INDIA POPULAR BOARDS DIRECTORY */}
        <section className="space-y-4">
          <div className="flex items-end justify-between border-b border-[#E4E9E7] dark:border-slate-800 pb-3">
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#161D1A] dark:text-white flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#3B82F6]" />
                <span>All India Education Boards Directory</span>
              </h2>
              <p className="text-xs text-[#7C8781] dark:text-slate-400 mt-0.5">
                Official portals and verified result links across national and state education boards.
              </p>
            </div>
            <Link
              href="/school/boards"
              className="text-xs font-semibold text-[#3B82F6] hover:underline flex items-center gap-1"
            >
              <span>View All 28+ Boards</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {boards.slice(0, 8).map((b) => (
              <div
                key={b.id}
                className="bg-white dark:bg-slate-900 rounded-[1.125rem] p-4 border border-[#E4E9E7] dark:border-slate-800 shadow-card space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2 py-0.5 rounded-md font-mono font-medium text-[11px] bg-[#F5F7F6] dark:bg-slate-800 text-[#161D1A] dark:text-slate-200 border border-[#E4E9E7] dark:border-slate-700">
                    {b.code}
                  </span>
                  <VerificationBadge verified={true} label="Verified" />
                </div>

                <h3 className="font-display text-xs font-semibold text-[#161D1A] dark:text-white line-clamp-2">
                  {b.name}
                </h3>
                <p className="text-[11px] text-[#7C8781] dark:text-slate-400">
                  {b.state_name}
                </p>

                <div className="pt-2.5 border-t border-[#E4E9E7] dark:border-slate-800 flex items-center justify-between text-xs">
                  <a
                    href={b.official_website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#3B82F6] hover:underline flex items-center gap-1 text-[11px] font-semibold"
                  >
                    <span>Official Portal</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  <a
                    href={b.results_portal_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-green-600 dark:text-green-400 hover:underline text-[11px] font-semibold"
                  >
                    Results
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 6. SYLLABUS & PREVIOUS PAPERS QUICK ACCESS */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="p-6 rounded-[1.125rem] bg-white dark:bg-slate-900 border border-[#E4E9E7] dark:border-slate-800 shadow-card space-y-3">
            <span className="px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 text-[#3B82F6] text-xs font-medium inline-block">
              Study Curriculum
            </span>
            <h3 className="font-display text-xl font-semibold text-[#161D1A] dark:text-white">
              Class 10, 11 &amp; 12 Official Syllabus
            </h3>
            <p className="text-xs text-[#7C8781] dark:text-slate-400 leading-relaxed">
              Download official academic year curriculum PDFs with chapter weightages, practical marks breakdown, and deleted topic lists.
            </p>
            <div className="pt-2">
              <Link
                href="/school/syllabus"
                className="inline-flex h-10 items-center gap-2 px-4 bg-[#161D1A] dark:bg-white text-white dark:text-[#161D1A] font-medium rounded-xl text-xs hover:opacity-90 transition-opacity"
              >
                <span>Access Syllabus Directory</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div className="p-6 rounded-[1.125rem] bg-white dark:bg-slate-900 border border-[#E4E9E7] dark:border-slate-800 shadow-card space-y-3">
            <span className="px-2.5 py-1 rounded-full bg-violet-50 dark:bg-violet-950/60 text-violet-600 dark:text-violet-400 text-xs font-medium inline-block">
              Exam Practice
            </span>
            <h3 className="font-display text-xl font-semibold text-[#161D1A] dark:text-white">
              Previous Year Board Question Papers
            </h3>
            <p className="text-xs text-[#7C8781] dark:text-slate-400 leading-relaxed">
              Official annual and compartment question papers with board marking schemes and answer keys across recent academic years.
            </p>
            <div className="pt-2">
              <Link
                href="/school/question-papers"
                className="inline-flex h-10 items-center gap-2 px-4 bg-[#3B82F6] hover:bg-[#2563EB] text-white font-semibold rounded-xl text-xs shadow-cta transition-colors"
              >
                <span>Download Question Papers</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </section>

        {/* 7. COPYRIGHT & SECURITY NOTICE */}
        <div className="p-4 rounded-[1.125rem] bg-[#F5F7F6] dark:bg-slate-900 border border-[#E4E9E7] dark:border-slate-800 text-xs text-[#7C8781] dark:text-slate-400 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-[#3B82F6] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold text-[#161D1A] dark:text-white">Official Open-Access Education Notice</p>
            <p className="leading-relaxed">
              ExamHub India links to textbooks published under open educational access by NCERT and State SCERTs. We do not charge students fees for open links and do not collect confidential board credentials.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
