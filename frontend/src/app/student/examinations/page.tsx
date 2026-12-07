"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { 
  Award, Search, Filter, BookOpen, ExternalLink, 
  Calendar, CheckCircle2, Plus, FileText, ArrowRight
} from "lucide-react";
import StudentNav from "@/components/StudentNav";
import { fetchApi } from "@/lib/api";
import { VerificationBadge } from "@/components/DesignSystem";

export default function StudentExaminationsPage() {
  const [exams, setExams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [registeredIds, setRegisteredIds] = useState<number[]>([]);
  const [successMsg, setSuccessMsg] = useState("");
  const [registeringId, setRegisteringId] = useState<number | null>(null);

  useEffect(() => {
    loadData();
  }, [search]);

  async function loadData() {
    setLoading(true);
    try {
      const userStr = localStorage.getItem("examhub_user");
      const user = userStr ? JSON.parse(userStr) : null;
      const userId = user?.id || 1;

      const [examsRes, myExamsRes] = await Promise.all([
        fetchApi(`/api/exams?limit=50${search.trim() ? `&q=${encodeURIComponent(search.trim())}` : ""}`),
        fetchApi(`/api/student/exams?user_id=${userId}`).catch(() => ({ registered_exams: [] }))
      ]);

      setExams(examsRes || []);
      if (myExamsRes && myExamsRes.registered_exams) {
        setRegisteredIds(myExamsRes.registered_exams.map((r: any) => r.examination_id).filter(Boolean));
      }
    } catch (err) {
      console.error("Failed to load examinations:", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleAddToMyExams(exam: any) {
    setRegisteringId(exam.id);
    try {
      const userStr = localStorage.getItem("examhub_user");
      const user = userStr ? JSON.parse(userStr) : null;
      const userId = user?.id || 1;

      const res = await fetchApi(`/api/student/exams/register?user_id=${userId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          examination_id: exam.id,
          status: "ADDED_TO_MY_EXAMS",
          notes: `Added from public national catalog on ${new Date().toLocaleDateString()}`
        })
      });

      if (res && res.success) {
        setRegisteredIds([...registeredIds, exam.id]);
        setSuccessMsg(`Added ${exam.name} to your registered exams and synced with your calendar!`);
        setTimeout(() => setSuccessMsg(""), 4000);
      }
    } catch (err: any) {
      alert("Failed to register: " + (err.message || "Unknown error"));
    } finally {
      setRegisteringId(null);
    }
  }

  return (
    <div className="min-h-screen bg-[#EDF0EF] dark:bg-slate-950 font-body text-[#161D1A] dark:text-slate-100 pb-16">
      <StudentNav />

      <main className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <div className="flex items-center gap-2">
              <VerificationBadge verified={true} label="Official Examination Registry" />
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#161D1A] dark:text-white tracking-tight mt-2">
              National &amp; State Examinations
            </h1>
            <p className="text-sm text-[#7C8781] dark:text-slate-400 mt-1">
              Explore verified civil service, engineering, entrance, banking, and university examinations across India.
            </p>
          </div>

          <Link
            href="/student/my-exams"
            className="inline-flex h-10 items-center gap-2 px-4 bg-[#3B82F6] hover:bg-[#2563EB] text-white font-semibold text-xs rounded-xl shadow-cta transition-colors shrink-0"
          >
            <BookOpen className="w-4 h-4" />
            <span>View My Registered Exams</span>
          </Link>
        </div>

        {/* Success Alert */}
        {successMsg && (
          <div className="p-3.5 bg-green-50 dark:bg-green-950/40 border border-green-200 dark:border-green-900/50 text-green-800 dark:text-green-300 rounded-[1.125rem] text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Search Bar */}
        <div className="bg-white dark:bg-slate-900 border border-[#E4E9E7] dark:border-slate-800 rounded-[1.125rem] p-4 shadow-card">
          <div className="relative">
            <Search className="w-4 h-4 text-[#7C8781] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by exam name, organizing body (e.g. UPSC, NTA, SSC), or exam code..."
              className="w-full h-11 pl-10 pr-4 bg-[#F5F7F6] dark:bg-slate-800 border border-[#E4E9E7] dark:border-slate-700 rounded-xl text-sm text-[#161D1A] dark:text-white placeholder:text-[#7C8781] focus:outline-none focus:border-[#3B82F6]/40 focus:bg-white dark:focus:bg-slate-900"
            />
          </div>
        </div>

        {/* Examination Cards Grid */}
        {loading ? (
          <div className="py-20 text-center text-[#7C8781]">
            <div className="w-8 h-8 border-4 border-[#3B82F6] border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
            Searching official national examinations...
          </div>
        ) : exams.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-[#E4E9E7] dark:border-slate-800 rounded-[1.125rem] p-12 text-center shadow-card">
            <Award className="w-10 h-10 text-[#7C8781] mx-auto mb-2" />
            <h3 className="font-display text-base font-semibold text-[#161D1A] dark:text-white">No examinations found</h3>
            <p className="text-xs text-[#7C8781] mt-1">Try searching with a broader keyword such as &quot;UPSC&quot; or &quot;Board&quot;.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {exams.map((exam) => {
              const isAdded = registeredIds.includes(exam.id);

              return (
                <div
                  key={exam.id}
                  className="bg-white dark:bg-slate-900 border border-[#E4E9E7] dark:border-slate-800 rounded-[1.125rem] p-5 shadow-card hover:border-[#3B82F6]/40 transition-colors flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex justify-between items-center gap-2">
                      <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#3B82F6] bg-blue-50 dark:bg-blue-950/60 px-2.5 py-0.5 rounded-full">
                        {exam.code || "GOVT"}
                      </span>
                      <span className="text-[11px] font-medium text-[#7C8781] bg-[#F5F7F6] dark:bg-slate-800 px-2.5 py-0.5 rounded-full">
                        {exam.exam_type}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-display text-base font-semibold text-[#161D1A] dark:text-white tracking-tight line-clamp-2">
                        {exam.name}
                      </h3>
                      {exam.organization && (
                        <p className="text-xs text-[#7C8781] dark:text-slate-400 font-medium mt-0.5 line-clamp-1">
                          {exam.organization.name}
                        </p>
                      )}
                    </div>

                    <p className="text-xs text-[#7C8781] dark:text-slate-400 line-clamp-3 leading-relaxed">
                      {exam.description || "Official national entrance and eligibility examination."}
                    </p>

                    <div className="flex flex-wrap gap-3 pt-2.5 border-t border-[#E4E9E7] dark:border-slate-800 text-[11px]">
                      {exam.syllabus_url && (
                        <a
                          href={exam.syllabus_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#3B82F6] hover:underline flex items-center gap-1 font-medium"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>Syllabus</span>
                        </a>
                      )}
                      {exam.official_website && (
                        <a
                          href={exam.official_website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#7C8781] hover:text-[#161D1A] dark:hover:text-white flex items-center gap-1 font-medium"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Official Portal</span>
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-[#E4E9E7] dark:border-slate-800 flex items-center justify-between">
                    {isAdded ? (
                      <span className="w-full h-9 px-3 bg-green-50 dark:bg-green-950/40 text-green-700 dark:text-green-300 font-semibold text-xs rounded-xl border border-green-200 dark:border-green-900/50 flex items-center justify-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-green-600" />
                        <span>Added to My Exams</span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleAddToMyExams(exam)}
                        disabled={registeringId === exam.id}
                        className="w-full h-9 bg-[#161D1A] dark:bg-white hover:opacity-90 text-white dark:text-[#161D1A] font-medium text-xs rounded-xl transition-opacity flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>{registeringId === exam.id ? "Adding..." : "Add to My Exams"}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
