"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Briefcase, Search, SlidersHorizontal, Calendar, MapPin, GraduationCap,
  Clock, Bookmark, BookmarkCheck, ExternalLink, ChevronRight, ArrowRight,
  Users, AlertCircle, RefreshCw, BellRing, ChevronDown
} from "lucide-react";
import { fetchApi } from "@/lib/api";
import { VerificationBadge } from "@/components/DesignSystem";

const CATEGORIES = [
  { id: "ALL", label: "All Opportunities" },
  { id: "GOVERNMENT", label: "Central Govt" },
  { id: "STATE_GOVERNMENT", label: "State Govt" },
  { id: "RAILWAY", label: "Railways" },
  { id: "BANKING", label: "Banking & Finance" },
  { id: "DEFENCE", label: "Defence & Police" },
  { id: "TEACHING", label: "Teaching & Faculty" },
  { id: "IT", label: "IT & Software" },
  { id: "INTERNSHIP", label: "Internships" },
  { id: "APPRENTICESHIP", label: "Apprenticeships" },
  { id: "REMOTE", label: "Remote Jobs" }
];

const QUALIFICATIONS = [
  "All Qualifications",
  "10th / 12th",
  "ITI / Diploma",
  "Any Graduate",
  "B.E/B.Tech",
  "B.Sc / BCA / B.Com",
  "Post Graduate / MBA / MCA",
  "B.Ed / Teaching"
];

const EXPERIENCES = [
  { id: "ALL", label: "Any Experience" },
  { id: "FRESHER", label: "Fresher Friendly" },
  { id: "0-1", label: "0 - 1 Years" },
  { id: "1-3", label: "1 - 3 Years" },
  { id: "3-5", label: "3 - 5 Years" },
  { id: "5+", label: "5+ Years" }
];

export default function JobsPage() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [totalCount, setTotalCount] = useState(0);

  // Filters
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [selectedQualification, setSelectedQualification] = useState("All Qualifications");
  const [selectedExperience, setSelectedExperience] = useState("ALL");
  const [selectedSector, setSelectedSector] = useState("ALL");
  const [selectedWorkMode, setSelectedWorkMode] = useState("ALL");
  const [closingSoonOnly, setClosingSoonOnly] = useState(false);
  const [sortBy, setSortBy] = useState("latest");
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    loadJobs();
  }, [selectedCategory, selectedQualification, selectedExperience, selectedSector, selectedWorkMode, closingSoonOnly, sortBy]);

  async function loadJobs() {
    setLoading(true);
    setLoadError(false);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.append("search", search.trim());
      if (selectedCategory !== "ALL") params.append("category", selectedCategory);
      if (selectedQualification !== "All Qualifications") params.append("qualification", selectedQualification);
      if (selectedExperience !== "ALL") params.append("experience", selectedExperience);
      if (selectedSector !== "ALL") params.append("sector", selectedSector);
      if (selectedWorkMode !== "ALL") params.append("work_mode", selectedWorkMode);
      if (closingSoonOnly) params.append("closing_soon", "true");
      params.append("sort_by", sortBy);
      params.append("limit", "50");

      const res = await fetchApi(`/api/jobs?${params.toString()}`);
      setJobs(res.jobs || []);
      setTotalCount(res.total || 0);
    } catch (err: any) {
      setLoadError(true);
      console.error("Failed to load jobs:", err);
    } finally {
      setLoading(false);
    }
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadJobs();
  };

  const handleToggleSave = async (e: React.MouseEvent, job: any) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const res = await fetchApi(`/api/jobs/${job.slug}/save`, { method: "POST" });
      setJobs(jobs.map(j => j.id === job.id ? { ...j, is_saved: res.saved } : j));
    } catch (err: any) {
      console.error("Save job error:", err);
    }
  };

  const clearAllFilters = () => {
    setSearch("");
    setSelectedCategory("ALL");
    setSelectedQualification("All Qualifications");
    setSelectedExperience("ALL");
    setSelectedSector("ALL");
    setSelectedWorkMode("ALL");
    setClosingSoonOnly(false);
    setSortBy("latest");
  };

  const activeFilterCount = [
    selectedCategory !== "ALL",
    selectedQualification !== "All Qualifications",
    selectedExperience !== "ALL",
    selectedSector !== "ALL",
    selectedWorkMode !== "ALL",
    closingSoonOnly,
    Boolean(search.trim())
  ].filter(Boolean).length;

  return (
    <div className="min-h-screen bg-[#EDF0EF] text-[#161D1A] pb-16 dark:bg-[#080F25] dark:text-[#F8FAFC]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">

        {/* Page Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-[#7C8781] dark:text-[#A8B6CC]">
              <Link href="/" className="hover:text-[#161D1A] dark:hover:text-white">Explore</Link>
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="text-[#161D1A] dark:text-white">Jobs</span>
            </div>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#161D1A] dark:text-white">
              Government &amp; public jobs
            </h1>
            <p className="mt-1 text-sm text-[#7C8781] dark:text-[#A8B6CC]">
              Browse verified recruitment notifications with direct links to official portals.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/jobs/saved"
              className="inline-flex min-h-10 items-center gap-2 rounded-[1.125rem] border border-[#E4E9E7] bg-white px-4 py-2 text-sm font-medium text-[#161D1A] shadow-[0_1px_2px_rgba(22,29,26,0.05)] hover:bg-[#F5F7F6] transition-colors dark:border-[#263754] dark:bg-[#111D38] dark:text-white dark:hover:bg-[#172641]"
            >
              <Bookmark className="h-4 w-4 text-[#7C8781]" />
              <span>Saved jobs</span>
            </Link>
            <Link
              href="/student/job-alerts"
              className="inline-flex min-h-10 items-center gap-2 rounded-[1.125rem] bg-[#3B82F6] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-600 transition-colors"
            >
              <BellRing className="h-4 w-4" />
              <span>Set job alert</span>
            </Link>
          </div>
        </div>

        {/* Search + Filter Card */}
        <div className="rounded-[1.125rem] border border-[#E4E9E7] bg-white p-4 sm:p-5 shadow-[0_1px_2px_rgba(22,29,26,0.05),0_1px_1px_rgba(22,29,26,0.03)] dark:border-[#263754] dark:bg-[#111D38]">
          <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7C8781]" />
              <input
                type="text"
                placeholder="Search jobs by title, organization (UPSC, SSC, RRB), or qualification…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-[1.125rem] border border-[#E4E9E7] bg-[#F5F7F6] py-3 pl-10 pr-14 text-sm text-[#161D1A] placeholder-[#7C8781] focus:border-[#3B82F6] focus:bg-white focus:outline-none dark:border-[#263754] dark:bg-[#172641] dark:text-white dark:placeholder-[#A8B6CC]"
              />
              <kbd className="hidden sm:inline-block pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 rounded-md border border-[#E4E9E7] bg-white px-1.5 py-0.5 font-mono text-[11px] text-[#7C8781] dark:border-[#263754] dark:bg-[#111D38]">
                ⌘K
              </kbd>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="flex-1 sm:flex-initial min-h-11 rounded-[1.125rem] bg-[#3B82F6] px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-600 transition-colors"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setShowFilters((v) => !v)}
                className={`inline-flex min-h-11 items-center gap-2 rounded-[1.125rem] border px-4 py-2.5 text-sm font-medium transition-colors ${
                  showFilters
                    ? "border-[#3B82F6] bg-blue-50 text-[#3B82F6] dark:bg-blue-950/60 dark:text-blue-300"
                    : "border-[#E4E9E7] bg-white text-[#161D1A] hover:bg-[#F5F7F6] dark:border-[#263754] dark:bg-[#172641] dark:text-white"
                }`}
              >
                <SlidersHorizontal className="h-4 w-4" />
                <span>Filters</span>
                <ChevronDown className={`h-3.5 w-3.5 transition-transform ${showFilters ? "rotate-180" : ""}`} />
              </button>
            </div>
          </form>

          {/* Category Horizontal Pills */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
              {CATEGORIES.map((cat) => {
                const isActive = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`rounded-full border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                      isActive
                        ? "border-[#3B82F6] bg-[#3B82F6] text-white"
                        : "border-[#E4E9E7] bg-[#F5F7F6] text-[#161D1A] hover:border-[#161D1A]/20 hover:bg-white dark:border-[#263754] dark:bg-[#172641] dark:text-slate-200"
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="ml-auto text-xs font-medium text-[#3B82F6] hover:underline"
              >
                Clear {activeFilterCount} filter{activeFilterCount > 1 ? "s" : ""}
              </button>
            )}
          </div>

          {/* Expandable Filter Panel */}
          {showFilters && (
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 rounded-[1.125rem] bg-[#F5F7F6] p-4 border border-[#E4E9E7] dark:bg-[#172641] dark:border-[#263754]">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#7C8781] dark:text-[#A8B6CC]">Qualification</label>
                <select
                  value={selectedQualification}
                  onChange={(e) => setSelectedQualification(e.target.value)}
                  className="w-full rounded-[1rem] border border-[#E4E9E7] bg-white py-2.5 px-3 text-sm text-[#161D1A] focus:border-[#3B82F6] focus:outline-none dark:border-[#263754] dark:bg-[#111D38] dark:text-white"
                >
                  {QUALIFICATIONS.map((q) => (
                    <option key={q} value={q}>{q}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#7C8781] dark:text-[#A8B6CC]">Sector</label>
                <select
                  value={selectedSector}
                  onChange={(e) => setSelectedSector(e.target.value)}
                  className="w-full rounded-[1rem] border border-[#E4E9E7] bg-white py-2.5 px-3 text-sm text-[#161D1A] focus:border-[#3B82F6] focus:outline-none dark:border-[#263754] dark:bg-[#111D38] dark:text-white"
                >
                  <option value="ALL">All Sectors</option>
                  <option value="CENTRAL_GOVT">Central Government</option>
                  <option value="STATE_GOVT">State Government</option>
                  <option value="PSU">Public Sector (PSU / Bank)</option>
                  <option value="PRIVATE">Private Sector</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#7C8781] dark:text-[#A8B6CC]">Experience</label>
                <select
                  value={selectedExperience}
                  onChange={(e) => setSelectedExperience(e.target.value)}
                  className="w-full rounded-[1rem] border border-[#E4E9E7] bg-white py-2.5 px-3 text-sm text-[#161D1A] focus:border-[#3B82F6] focus:outline-none dark:border-[#263754] dark:bg-[#111D38] dark:text-white"
                >
                  {EXPERIENCES.map((exp) => (
                    <option key={exp.id} value={exp.id}>{exp.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#7C8781] dark:text-[#A8B6CC]">Work Mode &amp; Deadline</label>
                <div className="space-y-2">
                  <select
                    value={selectedWorkMode}
                    onChange={(e) => setSelectedWorkMode(e.target.value)}
                    className="w-full rounded-[1rem] border border-[#E4E9E7] bg-white py-2 px-3 text-sm text-[#161D1A] focus:border-[#3B82F6] focus:outline-none dark:border-[#263754] dark:bg-[#111D38] dark:text-white"
                  >
                    <option value="ALL">All Modes</option>
                    <option value="ON_SITE">On-Site</option>
                    <option value="REMOTE">Remote / WFH</option>
                    <option value="HYBRID">Hybrid</option>
                  </select>
                  <label className="flex items-center gap-2 text-xs font-medium text-[#161D1A] dark:text-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={closingSoonOnly}
                      onChange={(e) => setClosingSoonOnly(e.target.checked)}
                      className="rounded border-[#E4E9E7] text-[#3B82F6] w-4 h-4"
                    />
                    <span>Closing within 3 days</span>
                  </label>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Results Meta & Sort Row */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm">
            <span className="font-semibold text-[#161D1A] dark:text-white">
              {loading ? "Loading notifications…" : `${jobs.length} of ${totalCount} jobs`}
            </span>
            {closingSoonOnly && (
              <span className="rounded-full bg-[#F4C542]/20 px-2.5 py-0.5 text-xs font-medium text-[#161D1A] dark:bg-amber-950/60 dark:text-amber-200">
                Closing soon
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-[#7C8781] dark:text-[#A8B6CC]">Sort</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-[1.125rem] border border-[#E4E9E7] bg-white py-2 px-3 text-xs font-medium text-[#161D1A] focus:border-[#3B82F6] focus:outline-none dark:border-[#263754] dark:bg-[#111D38] dark:text-white"
            >
              <option value="latest">Newest first</option>
              <option value="deadline">Closing soonest</option>
              <option value="popular">Most viewed</option>
              <option value="vacancies">Most vacancies</option>
            </select>
          </div>
        </div>

        {/* Job Cards Grid */}
        {loading ? (
          <div className="rounded-[1.125rem] border border-[#E4E9E7] bg-white p-12 text-center text-[#7C8781] flex flex-col items-center justify-center gap-3 dark:border-[#263754] dark:bg-[#111D38] dark:text-[#A8B6CC]">
            <RefreshCw className="w-6 h-6 animate-spin text-[#3B82F6]" />
            <span className="text-sm font-medium text-[#161D1A] dark:text-white">Loading job notifications…</span>
          </div>
        ) : loadError ? (
          <div className="rounded-[1.125rem] border border-[#E4E9E7] bg-white p-10 text-center space-y-3 dark:border-[#263754] dark:bg-[#111D38]">
            <AlertCircle className="w-8 h-8 text-amber-500 mx-auto" />
            <h2 className="font-display text-lg font-semibold text-[#161D1A] dark:text-white">Job notices are temporarily unavailable</h2>
            <p className="text-sm text-[#7C8781] dark:text-[#A8B6CC]">Please try again later or browse official portals directly.</p>
            <Link href="/official-websites" className="inline-flex rounded-[1.125rem] bg-[#3B82F6] px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-600 transition-colors">
              Browse source links
            </Link>
          </div>
        ) : jobs.length === 0 ? (
          <div className="rounded-[1.125rem] border border-[#E4E9E7] bg-white p-10 text-center space-y-3 dark:border-[#263754] dark:bg-[#111D38]">
            <AlertCircle className="w-8 h-8 text-amber-500 mx-auto" />
            <h2 className="font-display text-lg font-semibold text-[#161D1A] dark:text-white">No jobs match that search</h2>
            <p className="text-sm max-w-md mx-auto text-[#7C8781] dark:text-[#A8B6CC]">
              Try a different title or organization, or clear the active filters.
            </p>
            <button
              onClick={clearAllFilters}
              className="rounded-[1.125rem] bg-[#161D1A] px-5 py-2.5 text-sm font-semibold text-[#EDF0EF] hover:bg-[#161D1A]/90 transition-colors dark:bg-[#3B82F6] dark:text-white"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {jobs.map((job) => {
              const isClosingSoon = job.is_closing_soon;
              const isExpired = job.is_expired;
              const hasOfficialSource = Boolean(job.source_website_url || job.official_notification_pdf_url || job.official_application_url);

              return (
                <article
                  key={job.id || job.slug}
                  className="group flex flex-col rounded-[1.125rem] border border-[#E4E9E7] bg-white p-5 shadow-[0_1px_2px_rgba(22,29,26,0.05),0_1px_1px_rgba(22,29,26,0.03)] transition-colors hover:border-[#161D1A]/20 dark:border-[#263754] dark:bg-[#111D38]"
                >
                  {/* Top Row */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#F5F7F6] text-[#161D1A] dark:bg-[#172641] dark:text-white">
                      <Briefcase className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="flex items-center gap-2 flex-wrap justify-end">
                      <VerificationBadge verified={hasOfficialSource} />
                      {isClosingSoon && (
                        <span className="rounded-full bg-[#F4C542]/20 px-2.5 py-0.5 text-[11px] font-medium text-[#161D1A] dark:bg-amber-950/60 dark:text-amber-200">
                          Closing soon
                        </span>
                      )}
                      {isExpired && (
                        <span className="rounded-full bg-[#F5F7F6] px-2.5 py-0.5 text-[11px] font-medium text-[#7C8781] dark:bg-slate-800 dark:text-slate-400">
                          Closed
                        </span>
                      )}
                      <button
                        onClick={(e) => handleToggleSave(e, job)}
                        className={`grid h-8 w-8 place-items-center rounded-lg transition-colors ${
                          job.is_saved
                            ? "bg-blue-50 text-[#3B82F6] dark:bg-blue-950/60 dark:text-blue-300"
                            : "text-[#7C8781] hover:bg-[#F5F7F6] hover:text-[#161D1A] dark:text-[#A8B6CC] dark:hover:bg-[#172641] dark:hover:text-white"
                        }`}
                        aria-label={job.is_saved ? "Saved" : "Save job"}
                        title={job.is_saved ? "Saved" : "Save job"}
                      >
                        {job.is_saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Title & Org */}
                  <Link href={`/jobs/${job.slug}`} className="mt-4">
                    <h2 className="font-display text-lg font-semibold leading-snug tracking-tight text-[#161D1A] group-hover:text-[#3B82F6] dark:text-white line-clamp-2">
                      {job.title}
                    </h2>
                  </Link>
                  <p className="mt-1 text-sm text-[#7C8781] dark:text-[#A8B6CC] truncate">
                    {job.organization_name}
                  </p>

                  {/* 2x2 Raised Metadata Well */}
                  <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 rounded-[1.125rem] bg-[#F5F7F6] p-3.5 dark:bg-[#172641]">
                    <div className="flex items-start gap-2 min-w-0">
                      <MapPin className="mt-0.5 shrink-0 h-3.5 w-3.5 text-[#7C8781]" />
                      <div className="min-w-0">
                        <p className="text-[10px] font-medium uppercase tracking-wide text-[#7C8781] dark:text-[#A8B6CC]">Location</p>
                        <p className="truncate text-xs sm:text-sm font-medium text-[#161D1A] dark:text-white">{job.location}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2 min-w-0">
                      <GraduationCap className="mt-0.5 shrink-0 h-3.5 w-3.5 text-[#7C8781]" />
                      <div className="min-w-0">
                        <p className="text-[10px] font-medium uppercase tracking-wide text-[#7C8781] dark:text-[#A8B6CC]">Qualification</p>
                        <p className="truncate text-xs sm:text-sm font-medium text-[#161D1A] dark:text-white">{job.qualification}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2 min-w-0">
                      <Calendar className="mt-0.5 shrink-0 h-3.5 w-3.5 text-[#7C8781]" />
                      <div className="min-w-0">
                        <p className="text-[10px] font-medium uppercase tracking-wide text-[#7C8781] dark:text-[#A8B6CC]">Last date</p>
                        <p className={`truncate text-xs sm:text-sm font-medium ${isClosingSoon ? "text-amber-700 dark:text-amber-300" : "text-[#161D1A] dark:text-white"}`}>
                          {job.application_end_date ? new Date(job.application_end_date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "Ongoing"}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2 min-w-0">
                      <Users className="mt-0.5 shrink-0 h-3.5 w-3.5 text-[#7C8781]" />
                      <div className="min-w-0">
                        <p className="text-[10px] font-medium uppercase tracking-wide text-[#7C8781] dark:text-[#A8B6CC]">Vacancies</p>
                        <p className="truncate text-xs sm:text-sm font-medium text-[#161D1A] dark:text-white">
                          {job.vacancies_count ? `${job.vacancies_count.toLocaleString("en-IN")} posts` : "As per notice"}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Footer Row */}
                  <div className="mt-auto pt-4 flex items-center justify-between gap-3 border-t border-[#E4E9E7] dark:border-[#263754] mt-4">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F7F6] px-2.5 py-1 text-[11px] font-medium text-[#7C8781] dark:bg-[#172641] dark:text-[#A8B6CC]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#3B82F6]" />
                      <span>{String(job.sector || job.category || "Public").replace(/_/g, " ")}</span>
                    </span>
                    <div className="flex items-center gap-3">
                      <Link
                        href={`/jobs/${job.slug}`}
                        className="inline-flex items-center gap-1 text-sm font-semibold text-[#3B82F6] hover:text-[#161D1A] dark:hover:text-white"
                      >
                        <span>View details</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                      {!isExpired && job.official_application_url && (
                        <a
                          href={job.official_application_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => {
                            fetchApi(`/api/jobs/${job.slug}/apply`, { method: "POST" }).catch(() => {});
                          }}
                          className="inline-flex items-center gap-1 rounded-[1rem] border border-[#E4E9E7] bg-[#F5F7F6] px-2.5 py-1 text-xs font-medium text-[#161D1A] hover:bg-[#EDF0EF] dark:border-[#263754] dark:bg-[#172641] dark:text-white"
                        >
                          <span>Apply</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
