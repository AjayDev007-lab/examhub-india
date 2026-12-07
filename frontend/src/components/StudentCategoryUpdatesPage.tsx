"use client";

import React, { useState, useEffect } from "react";
import StudentUpdatesNav from "@/components/StudentUpdatesNav";
import StudentUpdateCard from "@/components/StudentUpdateCard";
import { fetchApi } from "@/lib/api";
import { Search, ShieldCheck, ChevronRight, CalendarDays } from "lucide-react";
import Link from "next/link";

interface StudentCategoryUpdatesPageProps {
  category: string;
  title: string;
  subtitle: string;
}

export default function StudentCategoryUpdatesPage({ category, title, subtitle }: StudentCategoryUpdatesPageProps) {
  const [updates, setUpdates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [badgeFilter, setBadgeFilter] = useState("ALL");
  const [closingSoonOnly, setClosingSoonOnly] = useState(false);

  useEffect(() => {
    loadCategoryUpdates();
  }, [category, badgeFilter, closingSoonOnly]);

  async function loadCategoryUpdates() {
    setLoading(true);
    setLoadError(null);
    try {
      const params = new URLSearchParams();
      if (category !== "ALL") params.append("category", category);
      if (badgeFilter !== "ALL") params.append("badge", badgeFilter);
      if (closingSoonOnly) params.append("closing_soon", "true");
      const res = await fetchApi(`/api/updates?${params.toString()}`);
      setUpdates(res.updates || []);
    } catch (err: any) {
      console.error(`Failed to load category ${category} updates:`, err);
      setLoadError(err?.message || "Updates feed is temporarily unavailable.");
    } finally {
      setLoading(false);
    }
  }

  const filtered = updates.filter((u) => {
    const term = search.toLowerCase();
    return (
      String(u.title || "").toLowerCase().includes(term) ||
      String(u.organization || "").toLowerCase().includes(term) ||
      (u.qualification && String(u.qualification).toLowerCase().includes(term))
    );
  });

  return (
    <div className="min-h-screen bg-[#EDF0EF] dark:bg-[#080F25] pb-20">
      {/* Studio Page Header */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-8 pb-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-[#7C8781] dark:text-[#A8B6CC]">
              <Link href="/" className="hover:text-[#161D1A] dark:hover:text-white">Home</Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <Link href="/updates" className="hover:text-[#161D1A] dark:hover:text-white">Updates</Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-[#161D1A] dark:text-white">{title}</span>
            </div>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#161D1A] dark:text-white">
              {title}
            </h1>
            <p className="mt-1 text-sm text-[#7C8781] dark:text-[#A8B6CC] max-w-2xl leading-relaxed">
              {subtitle}
            </p>
          </div>
          <Link
            href="/student/calendar"
            className="inline-flex min-h-10 items-center gap-2 rounded-[1.125rem] border border-[#E4E9E7] bg-white px-4 py-2 text-sm font-medium text-[#161D1A] shadow-[0_1px_2px_rgba(22,29,26,0.05)] hover:bg-[#F5F7F6] dark:border-[#263754] dark:bg-[#111D38] dark:text-white"
          >
            <CalendarDays className="h-4 w-4 text-[#7C8781]" />
            <span>My calendar</span>
          </Link>
        </div>
      </section>

      <StudentUpdatesNav />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Search & Filters Card */}
        <div className="rounded-[1.125rem] border border-[#E4E9E7] bg-white p-4 sm:p-5 shadow-[0_1px_2px_rgba(22,29,26,0.05),0_1px_1px_rgba(22,29,26,0.03)] space-y-4 dark:border-[#263754] dark:bg-[#111D38]">
          <div className="flex flex-col md:flex-row md:items-center gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7C8781]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search notifications, boards, or organizations…"
                className="w-full pl-10 pr-4 py-2.5 rounded-[1.125rem] bg-[#F5F7F6] dark:bg-[#172641] border border-[#E4E9E7] dark:border-[#263754] text-sm text-[#161D1A] dark:text-white placeholder-[#7C8781] focus:outline-none focus:border-[#3B82F6]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <select
                value={badgeFilter}
                onChange={(e) => setBadgeFilter(e.target.value)}
                className="px-3.5 py-2.5 rounded-[1.125rem] bg-[#F5F7F6] dark:bg-[#172641] border border-[#E4E9E7] dark:border-[#263754] text-[#161D1A] dark:text-slate-200 font-medium focus:outline-none focus:border-[#3B82F6]"
              >
                <option value="ALL">All Verification States</option>
                <option value="OFFICIALLY_VERIFIED">Verified only</option>
                <option value="THIRD_PARTY">Employer Direct</option>
                <option value="EXPECTED_UNOFFICIAL">Needs checking</option>
              </select>

              <button
                type="button"
                onClick={() => setBadgeFilter(badgeFilter === "OFFICIALLY_VERIFIED" ? "ALL" : "OFFICIALLY_VERIFIED")}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium transition-colors ${
                  badgeFilter === "OFFICIALLY_VERIFIED"
                    ? "border-green-200 bg-green-50 text-green-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                    : "border-[#E4E9E7] bg-[#F5F7F6] text-[#7C8781] hover:text-[#161D1A] dark:border-[#263754] dark:bg-[#172641] dark:text-[#A8B6CC]"
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Verified only</span>
              </button>

              <label className="flex items-center gap-2 cursor-pointer font-medium text-[#161D1A] dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={closingSoonOnly}
                  onChange={(e) => setClosingSoonOnly(e.target.checked)}
                  className="rounded border-[#E4E9E7] text-[#3B82F6] focus:ring-[#3B82F6] w-4 h-4"
                />
                <span>Closing soon</span>
              </label>
            </div>
          </div>
        </div>

        {/* Result Count */}
        <div className="flex items-center justify-between text-sm">
          <p className="text-[#7C8781] dark:text-[#A8B6CC]">
            <span className="font-display font-semibold text-[#161D1A] dark:text-white">{filtered.length}</span> notifications
          </p>
        </div>

        {/* Updates Feed */}
        {loading ? (
          <div className="rounded-[1.125rem] border border-[#E4E9E7] bg-white p-16 text-center text-[#7C8781] text-sm dark:border-[#263754] dark:bg-[#111D38] dark:text-[#A8B6CC]">
            Loading verified notifications…
          </div>
        ) : loadError ? (
          <div className="p-10 text-center bg-white dark:bg-[#111D38] rounded-[1.125rem] border border-[#E4E9E7] dark:border-[#263754] space-y-3">
            <p className="font-display text-base font-semibold text-[#161D1A] dark:text-white">Unable to load updates</p>
            <p className="text-xs text-[#7C8781] dark:text-[#A8B6CC]">{loadError}</p>
            <button
              type="button"
              onClick={loadCategoryUpdates}
              className="h-9 px-4 rounded-xl bg-[#3B82F6] text-white text-xs font-semibold hover:bg-[#2563EB] cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center bg-white dark:bg-[#111D38] rounded-[1.125rem] border border-[#E4E9E7] dark:border-[#263754] text-[#7C8781] dark:text-[#A8B6CC] text-sm">
            No updates found matching your filter criteria.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filtered.map((u) => (
              <StudentUpdateCard key={u.id} update={u} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
