"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { 
  Briefcase, Search, Filter, Calendar, MapPin, GraduationCap, 
  Clock, ShieldCheck, Bookmark, BookmarkCheck, ExternalLink, 
  ChevronRight, ArrowRight, Building, Sparkles, AlertCircle, RefreshCw, X
} from "lucide-react";
import { fetchApi } from "@/lib/api";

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

  // Mobile Filter Drawer
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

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

  return (
    <div className="min-h-screen bg-[#F8FAFD] text-[#152B4B] font-sans pb-16">
      {/* Calm, High-Trust Hero Banner */}
      <section className="relative border-b border-[#D9E6F7] bg-gradient-to-br from-[#F2F7FF] to-[#E8F1FF] pt-10 pb-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto space-y-4 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white border border-[#D8E4F6] text-[#435D7B] text-xs font-bold shadow-xs">
            <span className="w-2 h-2 rounded-full bg-[#2B9B6B]"></span>
            <span>VERIFIED PUBLIC RECRUITMENT NOTICES</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#152B4B] tracking-tight max-w-4xl mx-auto leading-tight">
            Find Public Job Notifications
          </h1>

          <p className="text-xs sm:text-sm text-[#62748C] max-w-2xl mx-auto leading-relaxed">
            Browse public sector and technology opportunities. Every notification links directly to the official conducting portal.
          </p>

          {/* Quick Sub-navigation Bar */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
            <Link
              href="/jobs/government"
              className="px-3.5 py-1.5 rounded-full bg-white border border-[#D9E4F2] hover:bg-blue-50 text-xs font-semibold text-[#152B4B] transition-colors shadow-2xs"
            >
              🏛️ Central Government
            </Link>
            <Link
              href="/jobs/railway"
              className="px-3.5 py-1.5 rounded-full bg-white border border-[#D9E4F2] hover:bg-blue-50 text-xs font-semibold text-[#152B4B] transition-colors shadow-2xs"
            >
              🚆 Railway Recruitment
            </Link>
            <Link
              href="/jobs/banking"
              className="px-3.5 py-1.5 rounded-full bg-white border border-[#D9E4F2] hover:bg-blue-50 text-xs font-semibold text-[#152B4B] transition-colors shadow-2xs"
            >
              🏦 Banking & Finance
            </Link>
            <Link
              href="/jobs/it"
              className="px-3.5 py-1.5 rounded-full bg-white border border-[#D9E4F2] hover:bg-blue-50 text-xs font-semibold text-[#152B4B] transition-colors shadow-2xs"
            >
              💻 IT & Software
            </Link>
          </div>

          {/* Search Form */}
          <form onSubmit={handleSearchSubmit} className="max-w-2xl mx-auto pt-3">
            <div className="relative flex items-center rounded-2xl bg-white border border-[#CFD9E7] p-1.5 shadow-sm focus-within:border-[#245FDB]">
              <Search className="w-5 h-5 text-[#6D7F95] ml-3.5 shrink-0" />
              <input
                type="text"
                placeholder="Search by job title, organization (UPSC, SSC, RRB), or qualification..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-transparent px-3.5 py-2.5 text-xs sm:text-sm text-[#152B4B] placeholder-[#7A8AA0] focus:outline-none"
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#245FDB] hover:bg-[#1D4ED8] text-white font-bold text-xs sm:text-sm transition-colors shadow-sm shrink-0"
              >
                Search
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Category Horizontal Filter Pills */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-none">
          {CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                  isActive
                    ? "bg-[#245FDB] text-white shadow-xs"
                    : "bg-white border border-[#D9E4F2] text-[#435D7B] hover:text-[#152B4B] hover:bg-slate-50"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Results Bar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white border border-[#E2E8F0] p-4 rounded-2xl text-xs text-[#152B4B] shadow-2xs">
          <div className="flex items-center space-x-2">
            <span className="font-bold text-[#152B4B] text-sm">
              {loading ? "Searching opportunities..." : `${totalCount} Job Notifications`}
            </span>
            {closingSoonOnly && (
              <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 text-[10px] font-bold border border-amber-200">
                Closing Within 3 Days
              </span>
            )}
          </div>

          <div className="flex items-center space-x-3 w-full sm:w-auto justify-between sm:justify-end">
            <button
              onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
              className="sm:hidden px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 flex items-center space-x-1.5 text-xs font-semibold"
            >
              <Filter className="w-3.5 h-3.5" />
              <span>Filters</span>
            </button>

            <div className="flex items-center space-x-2">
              <span className="text-slate-500">Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs text-[#152B4B] focus:outline-none focus:border-[#245FDB]"
              >
                <option value="latest">Latest Published</option>
                <option value="deadline">Closing Soonest</option>
                <option value="popular">Most Viewed</option>
                <option value="vacancies">Highest Vacancies</option>
              </select>
            </div>
          </div>
        </div>

        {/* 2-Column Layout: Sidebar Filters + Job Roster */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
          {/* Desktop Filter Sidebar */}
          <aside className={`lg:block ${mobileFilterOpen ? "block" : "hidden"} bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-6 text-xs text-[#152B4B] shadow-2xs`}>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-[#152B4B] text-sm flex items-center gap-2">
                <Filter className="w-4 h-4 text-[#245FDB]" />
                Refine Search
              </h3>
              <button
                onClick={clearAllFilters}
                className="text-[11px] text-[#245FDB] hover:underline font-semibold"
              >
                Reset All
              </button>
            </div>

            {/* Closing Soon Toggle */}
            <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200/80 space-y-1">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={closingSoonOnly}
                  onChange={(e) => setClosingSoonOnly(e.target.checked)}
                  className="rounded border-slate-300 text-amber-600 focus:ring-0 w-4 h-4"
                />
                <span className="text-xs font-bold text-amber-900">Deadlines Approaching</span>
              </label>
              <p className="text-[10px] text-amber-700/80 pl-6">Applications closing within 3 days</p>
            </div>

            {/* Qualification Filter */}
            <div className="space-y-2">
              <label className="font-bold text-[#152B4B] block uppercase tracking-wider text-[10px]">
                Educational Qualification
              </label>
              <select
                value={selectedQualification}
                onChange={(e) => setSelectedQualification(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-[#152B4B] focus:outline-none focus:border-[#245FDB]"
              >
                {QUALIFICATIONS.map((q) => (
                  <option key={q} value={q}>{q}</option>
                ))}
              </select>
            </div>

            {/* Experience Filter */}
            <div className="space-y-2">
              <label className="font-bold text-[#152B4B] block uppercase tracking-wider text-[10px]">
                Experience Level
              </label>
              <div className="space-y-1">
                {EXPERIENCES.map((exp) => (
                  <label key={exp.id} className="flex items-center space-x-2 text-[#435D7B] cursor-pointer hover:text-[#152B4B] py-0.5">
                    <input
                      type="radio"
                      name="experience_filter"
                      checked={selectedExperience === exp.id}
                      onChange={() => setSelectedExperience(exp.id)}
                      className="text-[#245FDB] border-slate-300 focus:ring-0"
                    />
                    <span>{exp.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Sector Filter */}
            <div className="space-y-2">
              <label className="font-bold text-[#152B4B] block uppercase tracking-wider text-[10px]">
                Sector Classification
              </label>
              <select
                value={selectedSector}
                onChange={(e) => setSelectedSector(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-[#152B4B] focus:outline-none focus:border-[#245FDB]"
              >
                <option value="ALL">All Sectors</option>
                <option value="CENTRAL_GOVT">Central Government</option>
                <option value="STATE_GOVT">State Government</option>
                <option value="PSU">Public Sector (PSU / Bank)</option>
                <option value="PRIVATE">Private Sector</option>
              </select>
            </div>

            {/* Work Mode */}
            <div className="space-y-2">
              <label className="font-bold text-[#152B4B] block uppercase tracking-wider text-[10px]">
                Work Mode
              </label>
              <select
                value={selectedWorkMode}
                onChange={(e) => setSelectedWorkMode(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-[#152B4B] focus:outline-none focus:border-[#245FDB]"
              >
                <option value="ALL">All Modes</option>
                <option value="ON_SITE">On-Site</option>
                <option value="REMOTE">Remote / Work from Home</option>
                <option value="HYBRID">Hybrid</option>
              </select>
            </div>

            {/* Official Sources Notice */}
            <div className="p-3.5 rounded-xl bg-[#F0F5FB] border border-[#D9E4F2] space-y-1 text-[#526983]">
              <p className="text-[11px] font-semibold text-[#152B4B] flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-[#245FDB]" />
                Independent Guide Notice
              </p>
              <p className="text-[10px] leading-relaxed">
                Exam Signal IN is an independent directory. Follow the source link and confirm the employer, domain, dates, and eligibility before applying.
              </p>
            </div>
          </aside>

          {/* Job Roster Cards */}
          <div className="lg:col-span-3 space-y-4">
            {loading ? (
              <div className="p-12 text-center text-slate-500 bg-white border border-[#E2E8F0] rounded-2xl flex flex-col items-center justify-center space-y-3 shadow-2xs">
                <RefreshCw className="w-6 h-6 animate-spin text-[#245FDB]" />
                <span className="text-sm font-semibold text-[#152B4B]">Loading job notifications...</span>
              </div>
            ) : loadError ? (
              <div className="p-10 text-center text-slate-600 bg-white border border-[#E2E8F0] rounded-2xl space-y-3 shadow-2xs">
                <AlertCircle className="w-8 h-8 text-amber-500 mx-auto" />
                <h3 className="text-base font-bold text-[#152B4B]">Job notices are temporarily unavailable</h3>
                <p className="text-xs text-[#62748C]">Please try again later or use the official source directory.</p>
                <Link href="/official-websites" className="inline-flex rounded-xl bg-[#245FDB] px-4 py-2 text-xs font-bold text-white hover:bg-[#1D4ED8] transition-colors">Browse source links</Link>
              </div>
            ) : jobs.length === 0 ? (
              <div className="p-12 text-center text-slate-600 bg-white border border-[#E2E8F0] rounded-2xl space-y-3 shadow-2xs">
                <AlertCircle className="w-8 h-8 text-amber-500 mx-auto" />
                <h3 className="text-base font-bold text-[#152B4B]">No job notifications found</h3>
                <p className="text-xs max-w-md mx-auto text-[#62748C]">
                  No notifications match your current filter selection. Try adjusting your qualification, sector, or keyword filters.
                </p>
                <button
                  onClick={clearAllFilters}
                  className="px-4 py-2 bg-[#245FDB] hover:bg-[#1D4ED8] text-white font-bold text-xs rounded-xl shadow-xs transition-colors"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              jobs.map((job) => {
                const isClosingSoon = job.is_closing_soon;
                const isExpired = job.is_expired;

                return (
                  <div
                    key={job.id}
                    className="bg-white border border-[#E2E8F0] hover:border-[#CBD5E1] rounded-2xl p-5 sm:p-6 transition-all space-y-4 shadow-2xs hover:shadow-xs"
                  >
                    {/* Header Row */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wide uppercase ${
                            job.sector === "CENTRAL_GOVT" ? "bg-blue-50 text-blue-700 border border-blue-200" :
                            job.sector === "STATE_GOVT" ? "bg-emerald-50 text-emerald-700 border border-emerald-200" :
                            job.sector === "PSU" ? "bg-purple-50 text-purple-700 border border-purple-200" :
                            "bg-amber-50 text-amber-700 border border-amber-200"
                          }`}>
                            {job.sector.replace("_", " ")}
                          </span>

                          <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-semibold">
                            {job.category.replace("_", " ")}
                          </span>

                          {isClosingSoon && (
                            <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 text-[10px] font-bold border border-amber-200">
                              ⏳ Closing in ≤ 3 Days
                            </span>
                          )}

                          {isExpired && (
                            <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold">
                              Application Closed
                            </span>
                          )}
                        </div>

                        <Link href={`/jobs/${job.slug}`}>
                          <h2 className="text-base sm:text-lg font-bold text-[#152B4B] hover:text-[#245FDB] transition-colors leading-snug">
                            {job.title}
                          </h2>
                        </Link>

                        <p className="text-xs text-[#62748C] flex items-center gap-1.5 font-medium">
                          <Building className="w-3.5 h-3.5 text-slate-400" />
                          <span>{job.organization_name}</span>
                        </p>
                      </div>

                      {/* Bookmark Button */}
                      <button
                        onClick={(e) => handleToggleSave(e, job)}
                        className={`p-2.5 rounded-xl border transition-all shrink-0 ${
                          job.is_saved
                            ? "bg-blue-50 border-blue-300 text-[#245FDB]"
                            : "bg-slate-50 border-slate-200 text-slate-500 hover:text-[#152B4B] hover:bg-slate-100"
                        }`}
                        title={job.is_saved ? "Saved" : "Save Job"}
                      >
                        {job.is_saved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                      </button>
                    </div>

                    {/* Metadata Pill Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-100 text-xs">
                      <div className="space-y-0.5">
                        <span className="text-[10px] text-slate-400 block uppercase font-semibold">Qualification</span>
                        <span className="text-[#152B4B] font-semibold truncate block" title={job.qualification}>
                          {job.qualification}
                        </span>
                      </div>

                      <div className="space-y-0.5">
                        <span className="text-[10px] text-slate-400 block uppercase font-semibold">Total Vacancies</span>
                        <span className="text-emerald-700 font-bold block">
                          {job.vacancies_count ? `${job.vacancies_count.toLocaleString()} Posts` : "Refer Notification"}
                        </span>
                      </div>

                      <div className="space-y-0.5">
                        <span className="text-[10px] text-slate-400 block uppercase font-semibold">Salary / Pay Scale</span>
                        <span className="text-[#152B4B] font-semibold truncate block" title={job.salary_range || "As per 7th CPC"}>
                          {job.salary_range || "Official Rules"}
                        </span>
                      </div>

                      <div className="space-y-0.5">
                        <span className="text-[10px] text-slate-400 block uppercase font-semibold">Last Date to Apply</span>
                        <span className={`font-bold block ${isClosingSoon ? "text-amber-800 font-black" : "text-[#152B4B]"}`}>
                          {job.application_end_date ? new Date(job.application_end_date).toLocaleDateString("en-IN") : "Ongoing"}
                        </span>
                      </div>
                    </div>

                    {/* Footer Row */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-3 border-t border-slate-100 text-xs">
                      <div className="flex items-center space-x-3 text-[11px] text-[#62748C]">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-slate-400" />
                          {job.location} ({job.work_mode})
                        </span>
                        <span>•</span>
                        <span className="text-[#62748C] font-medium flex items-center gap-1">
                          <ShieldCheck className="w-3 h-3 text-[#245FDB]" />
                          {job.source_website_url || job.official_notification_pdf_url || job.official_application_url ? "Source link listed" : "Source not listed"}
                        </span>
                      </div>

                      <div className="flex items-center space-x-2.5 w-full sm:w-auto justify-end">
                        <Link
                          href={`/jobs/${job.slug}`}
                          className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#152B4B] text-xs font-semibold flex items-center space-x-1.5 transition-colors"
                        >
                          <span>{isExpired ? "Notice Details" : "Full Details"}</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </Link>

                        {isExpired ? (
                          <span className="px-3.5 py-2 rounded-xl bg-slate-100 text-slate-500 text-xs font-semibold flex items-center space-x-1 cursor-default">
                            <span>Applications Closed</span>
                          </span>
                        ) : (
                          <a
                            href={job.official_application_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => {
                              fetchApi(`/api/jobs/${job.slug}/apply`, { method: "POST" }).catch(() => {});
                            }}
                            className="px-4 py-2 rounded-xl bg-[#245FDB] hover:bg-[#1D4ED8] text-white font-bold text-xs flex items-center space-x-1.5 shadow-xs transition-colors"
                          >
                            <span>Apply Online</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
