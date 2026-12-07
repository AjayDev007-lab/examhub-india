"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  GraduationCap, Search, Filter, BookOpen, Download,
  ExternalLink, Bookmark, CheckCircle2, ChevronRight,
  Layers, FileText, ArrowRight, Clock, Building2, Eye, X, ShieldCheck
} from "lucide-react";
import { UniversityItem, UniversityQuestionPaper, initialUniversities, initialUniversityQuestionPapers } from "@/lib/platformData";
import { VerificationBadge } from "@/components/DesignSystem";

export default function UniversityQuestionPapersPage() {
  const [universities, setUniversities] = useState<UniversityItem[]>(initialUniversities);
  const [papers, setPapers] = useState<UniversityQuestionPaper[]>(initialUniversityQuestionPapers);
  const [loading, setLoading] = useState(false);

  // Drill-down filters
  const [selectedUniversity, setSelectedUniversity] = useState<string>("ALL");
  const [selectedDegree, setSelectedDegree] = useState<string>("ALL");
  const [selectedSemester, setSelectedSemester] = useState<string>("ALL");
  const [selectedYear, setSelectedYear] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  const [savedPaperIds, setSavedPaperIds] = useState<number[]>([]);
  const [previewPaper, setPreviewPaper] = useState<UniversityQuestionPaper | null>(null);

  useEffect(() => {
    fetchUniversities();
    fetchPapers();
    const saved = localStorage.getItem("examhub_saved_university_papers");
    if (saved) {
      try {
        setSavedPaperIds(JSON.parse(saved));
      } catch (_) {}
    }
  }, []);

  async function fetchUniversities() {
    try {
      const res = await fetch("/api/universities");
      const data = await res.json();
      if (data.universities) setUniversities(data.universities);
    } catch (_) {}
  }

  async function fetchPapers() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedUniversity !== "ALL") params.append("university_id", selectedUniversity);
      if (selectedDegree !== "ALL") params.append("degree", selectedDegree);
      if (selectedSemester !== "ALL") params.append("semester", selectedSemester);
      if (selectedYear !== "ALL") params.append("year", selectedYear);
      if (searchQuery.trim()) params.append("search", searchQuery.trim());

      const res = await fetch(`/api/university-papers?${params.toString()}`);
      const data = await res.json();
      if (data.papers) setPapers(data.papers);
    } catch (_) {
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchPapers();
  }, [selectedUniversity, selectedDegree, selectedSemester, selectedYear]);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    fetchPapers();
  }

  function toggleSavePaper(id: number) {
    let updated: number[];
    if (savedPaperIds.includes(id)) {
      updated = savedPaperIds.filter(p => p !== id);
    } else {
      updated = [...savedPaperIds, id];
    }
    setSavedPaperIds(updated);
    localStorage.setItem("examhub_saved_university_papers", JSON.stringify(updated));
  }

  const degreesList = ["B.E.", "B.Tech.", "B.Sc.", "B.Com.", "B.A.", "BCA", "BBA", "MBA", "MCA", "M.Sc.", "M.Com."];
  const semestersList = [1, 2, 3, 4, 5, 6, 7, 8];
  const yearsList = [2025, 2024, 2023, 2022, 2021, 2020];

  return (
    <div className="min-h-screen bg-[#EDF0EF] dark:bg-slate-950 font-body text-[#161D1A] dark:text-slate-100 pb-20">
      {/* 1. STUDIO PAGE HEADER */}
      <div className="mx-auto max-w-[1180px] px-4 sm:px-6 lg:px-8 pt-8 pb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-[#7C8781] dark:text-slate-400">
              Library · University Papers
            </p>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#161D1A] dark:text-white">
              University Question Papers
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-2 rounded-[1.125rem] border border-[#E4E9E7] dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs sm:text-sm text-[#7C8781] dark:text-slate-300 shadow-card">
              <Bookmark className="w-4 h-4 text-[#3B82F6]" />
              <span className="font-mono tabular-nums font-medium text-[#161D1A] dark:text-white">
                {savedPaperIds.length}
              </span>
              <span>saved</span>
            </div>
            <Link
              href="/school"
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#E4E9E7] dark:border-slate-700 bg-white dark:bg-slate-900 px-4 text-xs sm:text-sm font-medium text-[#161D1A] dark:text-slate-100 shadow-card hover:bg-[#F5F7F6] dark:hover:bg-slate-800 transition-colors"
            >
              <GraduationCap className="w-4 h-4 text-[#7C8781]" />
              <span>School &amp; NCERT</span>
            </Link>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1180px] px-4 sm:px-6 lg:px-8 space-y-6">
        {/* HERO BENTO + SEARCH BAR */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-8 rounded-[1.125rem] bg-white dark:bg-slate-900 border border-[#E4E9E7] dark:border-slate-800 p-6 shadow-card space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#3B82F6]/10 px-2.5 py-1 text-xs font-medium text-[#3B82F6]">
                <GraduationCap className="w-3.5 h-3.5" />
                Higher Education Archive
              </span>
              <VerificationBadge verified={true} label="Semester exam papers" />
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#161D1A] dark:text-white leading-tight">
              College &amp; university previous year question papers
            </h2>
            <p className="text-sm text-[#7C8781] dark:text-slate-400 leading-relaxed max-w-2xl">
              Browse semester question papers by subject code, degree, or university across Indian state and central institutions.
            </p>

            {/* Search Box */}
            <form onSubmit={handleSearchSubmit} className="pt-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#7C8781] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search subject code (e.g. CS8591), subject name, or degree..."
                  className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#F5F7F6] dark:bg-slate-800 border border-[#E4E9E7] dark:border-slate-700 text-[#161D1A] dark:text-white placeholder:text-[#7C8781] text-sm focus:outline-none focus:border-[#3B82F6]/40 focus:bg-white dark:focus:bg-slate-900"
                />
              </div>
              <button
                type="submit"
                className="h-11 px-5 rounded-xl bg-[#3B82F6] hover:bg-[#2563EB] text-white font-semibold text-sm transition-colors shadow-cta shrink-0 cursor-pointer"
              >
                Search Papers
              </button>
            </form>
          </div>

          <div className="lg:col-span-4 rounded-[1.125rem] bg-white dark:bg-slate-900 border border-[#E4E9E7] dark:border-slate-800 p-6 shadow-card flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-[#7C8781] dark:text-slate-400">
                Papers in view
              </p>
              <div className="mt-2.5 flex items-baseline gap-2">
                <p className="font-display text-4xl font-bold tracking-tight text-[#161D1A] dark:text-white tabular-nums">
                  {loading ? "—" : papers.length}
                </p>
                <span className="rounded-full bg-green-50 dark:bg-green-950/60 px-2 py-0.5 text-xs font-medium text-green-600 dark:text-green-400">
                  Open PDF
                </span>
              </div>
              <p className="mt-1 text-xs text-[#7C8781] dark:text-slate-400">
                indexed across {universities.length} universities
              </p>
            </div>
            <div className="mt-5 space-y-2.5 border-t border-[#E4E9E7] dark:border-slate-800 pt-4 text-xs sm:text-sm">
              <div className="flex items-center justify-between">
                <span className="text-[#7C8781] dark:text-slate-400">Universities</span>
                <span className="font-mono font-medium tabular-nums text-[#161D1A] dark:text-white">{universities.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#7C8781] dark:text-slate-400">Saved locally</span>
                <span className="font-mono font-medium tabular-nums text-[#161D1A] dark:text-white">{savedPaperIds.length}</span>
              </div>
            </div>
          </div>
        </section>

        {/* Independent Study Resource Disclaimer Notice */}
        <div className="rounded-[1.125rem] bg-[#F5F7F6] dark:bg-slate-900 border border-[#E4E9E7] dark:border-slate-800 p-4 text-xs text-[#7C8781] dark:text-slate-400 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-[#3B82F6] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-semibold text-[#161D1A] dark:text-white">Independent University Study Resource Notice</p>
            <p className="leading-relaxed">
              ExamHub India is an independent student academic resource guide. We catalog publicly available university question papers for reference, are not affiliated with any university, and do not issue mark sheets.
            </p>
          </div>
        </div>

        {/* 2. UNIVERSITY DIRECTORY QUICK SELECTOR */}
        <div className="bg-white dark:bg-slate-900 rounded-[1.125rem] p-5 shadow-card border border-[#E4E9E7] dark:border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-[#E4E9E7] dark:border-slate-800 pb-3">
            <span className="text-xs font-semibold text-[#161D1A] dark:text-slate-200 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-[#3B82F6]" />
              <span>Step 1: Choose Your University</span>
            </span>
            {selectedUniversity !== "ALL" && (
              <button
                type="button"
                onClick={() => setSelectedUniversity("ALL")}
                className="text-xs font-semibold text-[#3B82F6] hover:underline cursor-pointer"
              >
                Clear Selection
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
            {universities.map(u => (
              <button
                key={u.id}
                type="button"
                onClick={() => setSelectedUniversity(String(u.id))}
                className={`p-3 rounded-xl border text-left transition-colors flex flex-col justify-between cursor-pointer ${
                  selectedUniversity === String(u.id)
                    ? "bg-[#3B82F6]/10 border-[#3B82F6]/40 text-[#161D1A] dark:text-white"
                    : "bg-[#F5F7F6] dark:bg-slate-800/60 hover:bg-[#EDF0EF] dark:hover:bg-slate-800 border-[#E4E9E7] dark:border-slate-700 text-[#161D1A] dark:text-slate-300"
                }`}
              >
                <span className="font-display font-semibold text-xs line-clamp-1">{u.name}</span>
                <span className="text-[11px] text-[#7C8781] mt-0.5">{u.city}, {u.state}</span>
              </button>
            ))}
          </div>

          {/* Step 2: Degree, Semester, Year Drilldown Filters */}
          <div className="pt-3 border-t border-[#E4E9E7] dark:border-slate-800 flex flex-wrap items-center gap-2.5 text-xs">
            <span className="text-[#7C8781] font-medium flex items-center gap-1.5 mr-1">
              <Filter className="w-3.5 h-3.5" /> Filters
            </span>

            <select
              value={selectedDegree}
              onChange={e => setSelectedDegree(e.target.value)}
              className="h-9 px-3 rounded-xl bg-[#F5F7F6] dark:bg-slate-800 text-[#161D1A] dark:text-slate-200 border border-[#E4E9E7] dark:border-slate-700 focus:outline-none focus:border-[#3B82F6]/40"
            >
              <option value="ALL">All Degrees / Courses</option>
              {degreesList.map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>

            <select
              value={selectedSemester}
              onChange={e => setSelectedSemester(e.target.value)}
              className="h-9 px-3 rounded-xl bg-[#F5F7F6] dark:bg-slate-800 text-[#161D1A] dark:text-slate-200 border border-[#E4E9E7] dark:border-slate-700 focus:outline-none focus:border-[#3B82F6]/40"
            >
              <option value="ALL">All Semesters</option>
              {semestersList.map(s => (
                <option key={s} value={s}>Semester {s}</option>
              ))}
            </select>

            <select
              value={selectedYear}
              onChange={e => setSelectedYear(e.target.value)}
              className="h-9 px-3 rounded-xl bg-[#F5F7F6] dark:bg-slate-800 text-[#161D1A] dark:text-slate-200 border border-[#E4E9E7] dark:border-slate-700 focus:outline-none focus:border-[#3B82F6]/40"
            >
              <option value="ALL">All Exam Years</option>
              {yearsList.map(y => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>

            <span className="ml-auto text-xs text-[#7C8781]">
              Found <strong className="font-mono text-[#161D1A] dark:text-white">{papers.length}</strong> papers
            </span>
          </div>
        </div>

        {/* 3. PAPERS DIRECTORY GRID */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="p-5 rounded-[1.125rem] bg-white dark:bg-slate-900 border border-[#E4E9E7] dark:border-slate-800 animate-pulse space-y-3">
                <div className="h-5 bg-[#F5F7F6] dark:bg-slate-800 rounded w-2/3"></div>
                <div className="h-4 bg-[#F5F7F6] dark:bg-slate-800 rounded w-1/2"></div>
                <div className="h-12 bg-[#F5F7F6] dark:bg-slate-800 rounded"></div>
              </div>
            ))}
          </div>
        ) : papers.length === 0 ? (
          <div className="text-center py-14 bg-white dark:bg-slate-900 rounded-[1.125rem] border border-[#E4E9E7] dark:border-slate-800 shadow-card p-8 space-y-4">
            <BookOpen className="w-10 h-10 text-[#7C8781] mx-auto" />
            <h3 className="font-display text-lg font-semibold text-[#161D1A] dark:text-white">No Question Papers Found</h3>
            <p className="text-xs text-[#7C8781] max-w-md mx-auto">
              No papers matched your selected university or filter criteria. Try expanding your search or selecting &quot;All Semesters&quot;.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedUniversity("ALL");
                setSelectedDegree("ALL");
                setSelectedSemester("ALL");
                setSelectedYear("ALL");
                setSearchQuery("");
              }}
              className="px-4 py-2 rounded-xl bg-[#161D1A] dark:bg-white text-white dark:text-[#161D1A] text-xs font-medium hover:opacity-90 cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {papers.map(paper => {
              const isSaved = savedPaperIds.includes(paper.id);
              return (
                <div
                  key={paper.id}
                  className="p-5 rounded-[1.125rem] bg-white dark:bg-slate-900 border border-[#E4E9E7] dark:border-slate-800 hover:border-[#3B82F6]/40 transition-colors shadow-card flex flex-col justify-between space-y-4 group"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span className="text-[11px] font-medium text-[#3B82F6] uppercase tracking-wider block truncate">
                          {paper.university_name}
                        </span>
                        <h3 className="mt-0.5 font-display text-base font-semibold text-[#161D1A] dark:text-white line-clamp-1 group-hover:text-[#3B82F6] transition-colors">
                          {paper.subject_name}
                        </h3>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleSavePaper(paper.id)}
                        className={`p-2 rounded-xl border transition-colors shrink-0 cursor-pointer ${
                          isSaved
                            ? "bg-[#3B82F6]/10 border-[#3B82F6]/30 text-[#3B82F6]"
                            : "bg-[#F5F7F6] dark:bg-slate-800 border-[#E4E9E7] dark:border-slate-700 text-[#7C8781] hover:text-[#3B82F6]"
                        }`}
                        title={isSaved ? "Saved" : "Save Paper"}
                      >
                        <Bookmark className={`w-3.5 h-3.5 ${isSaved ? "fill-current" : ""}`} />
                      </button>
                    </div>

                    {/* Metadata Pills */}
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="px-2 py-0.5 rounded-full bg-[#F5F7F6] dark:bg-slate-800 font-mono font-medium text-[#161D1A] dark:text-slate-200 border border-[#E4E9E7] dark:border-slate-700">
                        {paper.subject_code}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-[#3B82F6] font-medium">
                        {paper.degree} · Sem {paper.semester}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-[#F5F7F6] dark:bg-slate-800 text-[#7C8781] font-medium">
                        {paper.exam_year} {paper.exam_session}
                      </span>
                    </div>

                    <p className="text-xs text-[#7C8781] dark:text-slate-400 line-clamp-2 leading-relaxed">
                      {paper.description}
                    </p>
                  </div>

                  {/* Raised Stats Well + Actions */}
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#F5F7F6] dark:bg-slate-800 p-2.5 text-center text-[11px]">
                      <div>
                        <p className="font-mono font-semibold text-[#161D1A] dark:text-white">{paper.file_size_mb} MB</p>
                        <p className="text-[#7C8781]">PDF size</p>
                      </div>
                      <div className="border-l border-[#E4E9E7] dark:border-slate-700">
                        <p className="font-mono font-semibold text-[#161D1A] dark:text-white tabular-nums">{paper.download_count}</p>
                        <p className="text-[#7C8781]">downloads</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setPreviewPaper(paper)}
                        className="flex-1 h-9 px-3 rounded-xl border border-[#E4E9E7] dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-[#F5F7F6] dark:hover:bg-slate-700 text-[#161D1A] dark:text-slate-200 font-medium text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5 text-[#7C8781]" />
                        <span>Preview</span>
                      </button>

                      <a
                        href={paper.pdf_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 h-9 px-3 rounded-xl bg-[#3B82F6] hover:bg-[#2563EB] text-white font-semibold text-xs flex items-center justify-center gap-1.5 shadow-cta transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Open PDF</span>
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 4. PDF PREVIEW MODAL */}
      {previewPaper && (
        <div className="fixed inset-0 z-50 bg-[#161D1A]/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-[#E4E9E7] dark:border-slate-800 rounded-[1.125rem] max-w-2xl w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-semibold text-[#3B82F6]">{previewPaper.university_name}</span>
                <h2 className="font-display text-lg font-semibold text-[#161D1A] dark:text-white mt-0.5">
                  {previewPaper.subject_name} ({previewPaper.subject_code})
                </h2>
                <p className="text-xs text-[#7C8781] mt-0.5">
                  {previewPaper.degree} · Semester {previewPaper.semester} · {previewPaper.exam_year} {previewPaper.exam_session}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setPreviewPaper(null)}
                className="p-2 rounded-xl bg-[#F5F7F6] dark:bg-slate-800 text-[#7C8781] hover:text-[#161D1A] dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 rounded-xl bg-[#F5F7F6] dark:bg-slate-800 border border-[#E4E9E7] dark:border-slate-700 space-y-1.5 text-xs">
              <span className="font-semibold text-[#161D1A] dark:text-slate-200 block">Syllabus &amp; Topics Covered</span>
              <p className="text-[#7C8781] dark:text-slate-300 leading-relaxed">
                {previewPaper.description}
              </p>
            </div>

            <div className="py-10 rounded-xl bg-[#F5F7F6] dark:bg-slate-800/60 border border-[#E4E9E7] dark:border-slate-700 flex flex-col items-center justify-center text-center p-6 space-y-3">
              <FileText className="w-10 h-10 text-[#3B82F6]" />
              <div className="font-display text-sm font-semibold text-[#161D1A] dark:text-white">
                Examination Question Paper PDF
              </div>
              <p className="text-xs text-[#7C8781] max-w-md">
                Open or download the verified university question paper PDF matching the semester exam scheme.
              </p>
              <a
                href={previewPaper.pdf_url}
                target="_blank"
                rel="noopener noreferrer"
                className="h-10 px-5 rounded-xl bg-[#3B82F6] hover:bg-[#2563EB] text-white font-semibold text-xs flex items-center gap-2 shadow-cta"
              >
                <Download className="w-4 h-4" />
                <span>Open &amp; Download PDF ({previewPaper.file_size_mb} MB)</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
