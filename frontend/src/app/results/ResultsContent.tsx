"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Award, Search, CheckCircle2, Download, AlertCircle,
  ExternalLink, FileText, ShieldCheck, Printer, RefreshCw,
  GraduationCap, Building2, Landmark, BookOpen, ChevronDown,
  Lock, Sparkles, X, ChevronRight, HelpCircle, ArrowLeft,
  Hash, UserRound, Bell
} from "lucide-react";
import { fetchApi, getFileUrl } from "@/lib/api";
import { VerificationBadge } from "@/components/DesignSystem";

// 6 Core Categories for "Modal 1 – Choose Your Examination"
interface ExamCategoryMeta {
  id: string;
  name: string;
  shortDesc: string;
  icon: React.ComponentType<{ className?: string }>;
  accentColor: string;
  bgLight: string;
  borderLight: string;
}

const MODAL_CATEGORIES: ExamCategoryMeta[] = [
  {
    id: "SCHOOL",
    name: "School Board",
    shortDesc: "CBSE, ICSE/ISC, NIOS & State Secondary Boards (Class 10th & 12th)",
    icon: GraduationCap,
    accentColor: "text-blue-600",
    bgLight: "bg-blue-50/80 hover:bg-blue-100/60",
    borderLight: "border-blue-200"
  },
  {
    id: "GOVERNMENT",
    name: "Government Examination",
    shortDesc: "UPSC Civil Services, SSC CGL/CHSL, State PSCs & Departmental Cadres",
    icon: Landmark,
    accentColor: "text-indigo-600",
    bgLight: "bg-indigo-50/80 hover:bg-indigo-100/60",
    borderLight: "border-indigo-200"
  },
  {
    id: "RAILWAY",
    name: "Railway",
    shortDesc: "Railway Recruitment Boards (RRB NTPC, Group D, ALP, Technician)",
    icon: ShieldCheck,
    accentColor: "text-cyan-600",
    bgLight: "bg-cyan-50/80 hover:bg-cyan-100/60",
    borderLight: "border-cyan-200"
  },
  {
    id: "UNIVERSITY",
    name: "University",
    shortDesc: "Central, State & Autonomous Universities (Semester Marksheets & CGPA)",
    icon: BookOpen,
    accentColor: "text-purple-600",
    bgLight: "bg-purple-50/80 hover:bg-purple-100/60",
    borderLight: "border-purple-200"
  },
  {
    id: "ENTRANCE",
    name: "Entrance Examination",
    shortDesc: "National Testing Agency (NEET UG, JEE Main, CUET, GATE, CAT)",
    icon: Sparkles,
    accentColor: "text-amber-600",
    bgLight: "bg-amber-50/80 hover:bg-amber-100/60",
    borderLight: "border-amber-200"
  },
  {
    id: "BANKING",
    name: "Banking",
    shortDesc: "IBPS PO/Clerk, SBI, RBI Grade B & Public Sector Financial Bodies",
    icon: Building2,
    accentColor: "text-emerald-600",
    bgLight: "bg-emerald-50/80 hover:bg-emerald-100/60",
    borderLight: "border-emerald-200"
  }
];

// Helper to filter exams by modal category
function matchesModalCategory(exam: any, catId: string): boolean {
  const orgCode = (exam.organization_code || "").toUpperCase();
  const name = (exam.name || "").toUpperCase();
  const code = (exam.code || "").toUpperCase();
  const orgName = (exam.organization_name || "").toUpperCase();
  const type = (exam.exam_type || "").toUpperCase();

  switch (catId) {
    case "SCHOOL":
      return (
        name.includes("CLASS") ||
        name.includes("10TH") ||
        name.includes("12TH") ||
        name.includes("BOARD") ||
        orgCode === "CBSE" ||
        orgCode === "CISCE" ||
        orgCode === "NIOS" ||
        orgName.includes("SECONDARY")
      );
    case "GOVERNMENT":
      return (
        orgCode === "UPSC" ||
        orgCode === "SSC" ||
        orgCode.includes("PSC") ||
        name.includes("CIVIL SERVICES") ||
        name.includes("CGL") ||
        name.includes("CHSL") ||
        name.includes("STAFF SELECTION") ||
        orgName.includes("PUBLIC SERVICE")
      );
    case "RAILWAY":
      return (
        orgCode === "RRB" ||
        name.includes("RAILWAY") ||
        name.includes("NTPC") ||
        name.includes("GROUP D") ||
        name.includes("ALP")
      );
    case "UNIVERSITY":
      return (
        type === "UNIVERSITY" ||
        orgName.includes("UNIVERSITY") ||
        name.includes("SEMESTER") ||
        orgCode === "DU" ||
        orgCode === "VTU" ||
        orgCode === "ANNA"
      );
    case "ENTRANCE":
      return (
        code.includes("NEET") ||
        code.includes("JEE") ||
        code.includes("CUET") ||
        code.includes("GATE") ||
        code.includes("CAT") ||
        orgCode === "NTA" ||
        name.includes("ENTRANCE") ||
        name.includes("ADMISSION")
      );
    case "BANKING":
      return (
        orgCode === "IBPS" ||
        orgCode === "SBI" ||
        orgCode === "RBI" ||
        name.includes("BANKING") ||
        name.includes("PROBATIONARY") ||
        name.includes("CLERK")
      );
    default:
      return true;
  }
}

export default function ResultsContent() {
  const searchParams = useSearchParams();
  const preselectedExamId = searchParams.get("exam_id");

  // Application State
  const [exams, setExams] = useState<any[]>([]);
  const [selectedExamId, setSelectedExamId] = useState<string>(preselectedExamId || "");
  const [rollNumber, setRollNumber] = useState("");
  const [regNumber, setRegNumber] = useState("");
  const [dob, setDob] = useState("");
  const [saveToDocs, setSaveToDocs] = useState(true);

  // Result retrieval status
  const [loading, setLoading] = useState(false);
  const [examsLoadError, setExamsLoadError] = useState<string | null>(null);
  const [resultData, setResultData] = useState<any>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Modal 1 State: Choose Your Examination
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalSearch, setModalSearch] = useState("");
  const [activeCategoryDrilldown, setActiveCategoryDrilldown] = useState<string | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // FAQ Accordion State
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

  const loadExamsList = () => {
    setExamsLoadError(null);
    fetchApi("/api/exams?limit=100")
      .then((data) => {
        setExams(data || []);
        if (preselectedExamId) {
          setSelectedExamId(preselectedExamId);
        }
      })
      .catch((err: any) => {
        console.error("Failed to fetch exams:", err);
        setExamsLoadError(err?.message || "Examination list is temporarily unavailable.");
      });
  };

  // Initial Data Fetch
  useEffect(() => {
    loadExamsList();
  }, [preselectedExamId]);

  // Lock body scroll and handle ESC key when modal is open
  useEffect(() => {
    if (isModalOpen) {
      document.body.style.overflow = "hidden";
      // Auto-focus search input
      setTimeout(() => searchInputRef.current?.focus(), 100);

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          setIsModalOpen(false);
          setActiveCategoryDrilldown(null);
        }
      };
      window.addEventListener("keydown", handleKeyDown);
      return () => {
        document.body.style.overflow = "";
        window.removeEventListener("keydown", handleKeyDown);
      };
    } else {
      document.body.style.overflow = "";
    }
  }, [isModalOpen]);

  const selectedExam = useMemo(() => {
    return exams.find((e) => e.id.toString() === selectedExamId);
  }, [exams, selectedExamId]);

  // Modal search results (global search across all exams)
  const modalSearchResults = useMemo(() => {
    if (!modalSearch.trim()) return [];
    const q = modalSearch.toLowerCase();
    return exams.filter((e) => {
      return (
        (e.name || "").toLowerCase().includes(q) ||
        (e.code || "").toLowerCase().includes(q) ||
        (e.organization_name || "").toLowerCase().includes(q) ||
        (e.organization_code || "").toLowerCase().includes(q)
      );
    });
  }, [exams, modalSearch]);

  // Category drilldown exams
  const categoryExams = useMemo(() => {
    if (!activeCategoryDrilldown) return [];
    return exams.filter((e) => matchesModalCategory(e, activeCategoryDrilldown));
  }, [exams, activeCategoryDrilldown]);

  // Handle selecting an examination from the modal
  const handleSelectExamFromModal = (examId: number) => {
    setSelectedExamId(examId.toString());
    setIsModalOpen(false);
    setActiveCategoryDrilldown(null);
    setModalSearch("");
    setResultData(null);
    setErrorMsg(null);
  };

  const handleCheckResult = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedExamId) {
      setErrorMsg("Please choose an examination first using 'Find My Result'.");
      setIsModalOpen(true);
      return;
    }
    if (!rollNumber.trim()) {
      setErrorMsg("Please enter your Roll Number or Hall Ticket Number.");
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    setResultData(null);
    setSaveSuccess(false);

    try {
      const res = await fetchApi("/api/results/check", {
        method: "POST",
        body: JSON.stringify({
          examination_id: parseInt(selectedExamId),
          roll_number: rollNumber.trim(),
          registration_number: regNumber.trim() || undefined,
          date_of_birth: dob.trim() || undefined,
          save_to_documents: saveToDocs,
        }),
      });
      setResultData(res);
      if (res.has_scorecard || res.document_id) {
        setSaveSuccess(true);
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Result query could not be completed. Please verify your roll number or try the official portal link below.");
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  const faqs = [
    {
      q: "Where do I locate my Roll Number or Hall Ticket Number?",
      a: "Your roll number is printed prominently on your official admit card / hall ticket issued by the conducting examination board. It was also delivered to your registered mobile number and email upon application submission."
    },
    {
      q: "Why is my examination showing as 'Result Under Evaluation'?",
      a: "Boards publish evaluation databases in chronological cycles. If the conducting commission has not yet released the final merit list or marks file, verify the official publication date using the direct portal gateway link provided on this page."
    },
    {
      q: "Can I download and print my authentic scorecard?",
      a: "Yes. Once your result scorecard renders on this dashboard, click 'Download PDF Scorecard' or 'Print Document'. The file generated includes tamper-evident digital verification metadata."
    },
    {
      q: "How does the Personal Vault document storage work?",
      a: "When 'Save to Personal Vault' is enabled, your retrieved scorecard is encrypted and archived into your private candidate library for permanent, secure access on mobile and desktop."
    }
  ];

  const verifiedExamCount = useMemo(() => {
    return exams.filter((e) => Boolean(e.official_website)).length;
  }, [exams]);

  return (
    <div className="min-h-screen bg-[#EDF0EF] dark:bg-slate-950 font-body text-[#161D1A] dark:text-slate-100">
      {/* Studio Page Header */}
      <div className="mx-auto max-w-[1180px] px-4 sm:px-6 lg:px-8 pt-8 pb-6">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#7C8781] dark:text-slate-400">
              <Link href="/" className="hover:text-[#161D1A] dark:hover:text-white transition-colors">
                ExamHub India
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-[#161D1A] dark:text-slate-200">Results</span>
              <span className="mx-1 text-[#E4E9E7] dark:text-slate-700">•</span>
              <VerificationBadge verified={true} label="Official gateway index" />
            </div>
            <h1 className="mt-2 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#161D1A] dark:text-white">
              Results
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#7C8781] dark:text-slate-400">
              Find examination results by board, exam name, or roll number. Every board links straight to its official portal.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2.5 md:pt-4">
            <Link
              href="/updates/results"
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-[#E4E9E7] dark:border-slate-700 bg-white dark:bg-slate-900 px-4 text-sm font-medium text-[#161D1A] dark:text-slate-100 shadow-card transition-colors hover:bg-[#F5F7F6] dark:hover:bg-slate-800"
            >
              <Bell className="w-4 h-4 text-[#7C8781]" />
              <span>Result alerts</span>
            </Link>
            <button
              type="button"
              onClick={() => {
                setIsModalOpen(true);
                setActiveCategoryDrilldown(null);
                setModalSearch("");
              }}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#3B82F6] px-4 text-sm font-semibold text-white shadow-cta transition-colors hover:bg-[#2563EB] cursor-pointer"
            >
              <Search className="w-4 h-4" />
              <span>Find My Result</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-[1180px] px-4 sm:px-6 lg:px-8 pb-14 space-y-6">
        {/* Selected Examination + Quick Switch Strip */}
        <div className="rounded-[1.125rem] bg-white dark:bg-slate-900 border border-[#E4E9E7] dark:border-slate-800 p-5 shadow-card space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#F5F7F6] dark:bg-slate-800 border border-[#E4E9E7] dark:border-slate-700 text-[#3B82F6]">
                <Award className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-[#7C8781] dark:text-slate-400 block">
                  Selected Examination
                </span>
                <h2 className="font-display text-base sm:text-lg font-semibold text-[#161D1A] dark:text-white truncate">
                  {selectedExam ? selectedExam.name : "No Examination Selected"}
                </h2>
                <p className="text-xs text-[#7C8781] dark:text-slate-400 truncate">
                  {selectedExam
                    ? `${selectedExam.organization_name} (${selectedExam.organization_code}) · Cycle: ${selectedExam.cycle} ${selectedExam.year}`
                    : "Choose your examination board below or open the selector modal."}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setIsModalOpen(true);
                setActiveCategoryDrilldown(null);
              }}
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl border border-[#E4E9E7] dark:border-slate-700 bg-[#F5F7F6] dark:bg-slate-800 px-3.5 text-xs font-semibold text-[#161D1A] dark:text-slate-100 transition-colors hover:bg-[#EDF0EF] dark:hover:bg-slate-700 cursor-pointer"
            >
              <span>{selectedExam ? "Change exam" : "Select exam"}</span>
              <ChevronRight className="w-3.5 h-3.5 text-[#7C8781]" />
            </button>
          </div>

          {examsLoadError ? (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E4E9E7] dark:border-slate-800 pt-3.5 text-xs text-rose-600 dark:text-rose-400">
              <span>{examsLoadError}</span>
              <button
                type="button"
                onClick={loadExamsList}
                className="font-semibold underline hover:no-underline cursor-pointer"
              >
                Retry loading boards
              </button>
            </div>
          ) : exams.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 border-t border-[#E4E9E7] dark:border-slate-800 pt-3.5">
              <span className="mr-1 text-[11px] font-semibold uppercase tracking-wide text-[#7C8781] dark:text-slate-400">
                Quick boards
              </span>
              {exams.slice(0, 6).map((e) => (
                <button
                  key={e.id}
                  type="button"
                  onClick={() => {
                    setSelectedExamId(e.id.toString());
                    setResultData(null);
                    setErrorMsg(null);
                  }}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    selectedExamId === e.id.toString()
                      ? "border-[#3B82F6]/30 bg-[#3B82F6]/10 text-[#3B82F6] font-semibold"
                      : "border-[#E4E9E7] dark:border-slate-700 bg-[#F5F7F6] dark:bg-slate-800 text-[#7C8781] dark:text-slate-300 hover:text-[#161D1A] dark:hover:text-white"
                  }`}
                >
                  {e.code || e.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 2-Column Workspace: Credentials Form + Side Rail */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* LEFT: Result Checking Form (8 cols) */}
          <div className="lg:col-span-8 space-y-5">
            <div className="rounded-[1.125rem] bg-white dark:bg-slate-900 border border-[#E4E9E7] dark:border-slate-800 p-6 shadow-card space-y-5">
              <div className="flex items-start justify-between gap-4 border-b border-[#E4E9E7] dark:border-slate-800 pb-4">
                <div>
                  <h3 className="font-display text-base font-semibold text-[#161D1A] dark:text-white flex items-center gap-2">
                    <FileText className="w-4 h-4 text-[#3B82F6]" />
                    <span>Candidate Examination Credentials</span>
                  </h3>
                  <p className="text-xs text-[#7C8781] dark:text-slate-400 mt-1">
                    Enter your roll or hall ticket number exactly as printed on your official admit card.
                  </p>
                </div>
                {selectedExam && (
                  <VerificationBadge
                    verified={Boolean(selectedExam.official_website)}
                    label={selectedExam.official_website ? "Verified source" : "Needs checking"}
                  />
                )}
              </div>

              <form onSubmit={handleCheckResult} className="space-y-4">
                {/* Target Examination Field */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#7C8781] dark:text-slate-400">
                    Target Examination *
                  </label>
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(true)}
                    className="w-full h-12 px-3.5 rounded-xl border border-[#E4E9E7] dark:border-slate-700 bg-[#F5F7F6] dark:bg-slate-800 hover:bg-[#EDF0EF] dark:hover:bg-slate-700/70 text-left text-sm flex items-center justify-between cursor-pointer transition-colors"
                  >
                    <span className={selectedExam ? "text-[#161D1A] dark:text-white font-semibold" : "text-[#7C8781] dark:text-slate-400"}>
                      {selectedExam ? selectedExam.name : "Select examination (UPSC, NEET, CBSE, SSC, RRB...)"}
                    </span>
                    <ChevronDown className="w-4 h-4 text-[#7C8781]" />
                  </button>
                </div>

                {/* Roll Number & Application Number */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-[#7C8781] dark:text-slate-400">
                      Roll / Hall Ticket No. *
                    </label>
                    <input
                      type="text"
                      required
                      value={rollNumber}
                      onChange={(e) => setRollNumber(e.target.value)}
                      placeholder="e.g. 2604108821"
                      className="h-11 w-full px-3.5 rounded-xl border border-[#E4E9E7] dark:border-slate-700 bg-[#F5F7F6] dark:bg-slate-800 text-[#161D1A] dark:text-white text-sm font-medium placeholder:text-[#7C8781] focus:outline-none focus:border-[#3B82F6]/40 focus:bg-white dark:focus:bg-slate-900 focus:ring-2 focus:ring-[#3B82F6]/15 transition-all font-mono"
                    />
                    <span className="text-[11px] text-[#7C8781] dark:text-slate-400 block">
                      As printed on your admit card
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-medium text-[#7C8781] dark:text-slate-400">
                        Application No.
                      </label>
                      <span className="text-[11px] text-[#7C8781] dark:text-slate-500">Optional</span>
                    </div>
                    <input
                      type="text"
                      value={regNumber}
                      onChange={(e) => setRegNumber(e.target.value)}
                      placeholder="e.g. RID-2604108821"
                      className="h-11 w-full px-3.5 rounded-xl border border-[#E4E9E7] dark:border-slate-700 bg-[#F5F7F6] dark:bg-slate-800 text-[#161D1A] dark:text-white text-sm font-medium placeholder:text-[#7C8781] focus:outline-none focus:border-[#3B82F6]/40 focus:bg-white dark:focus:bg-slate-900 focus:ring-2 focus:ring-[#3B82F6]/15 transition-all font-mono"
                    />
                    <span className="text-[11px] text-[#7C8781] dark:text-slate-400 block">
                      Needed only if required by board
                    </span>
                  </div>
                </div>

                {/* Date of Birth & Personal Vault Toggle */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-[#7C8781] dark:text-slate-400">
                      Date of Birth
                    </label>
                    <input
                      type="date"
                      value={dob}
                      onChange={(e) => setDob(e.target.value)}
                      className="h-11 w-full px-3.5 rounded-xl border border-[#E4E9E7] dark:border-slate-700 bg-[#F5F7F6] dark:bg-slate-800 text-[#161D1A] dark:text-white text-sm font-medium focus:outline-none focus:border-[#3B82F6]/40 focus:bg-white dark:focus:bg-slate-900 focus:ring-2 focus:ring-[#3B82F6]/15 transition-all"
                    />
                    <span className="text-[11px] text-[#7C8781] dark:text-slate-400 block">
                      Where required by board (DD/MM/YYYY)
                    </span>
                  </div>

                  <div className="flex items-center rounded-xl bg-[#F5F7F6] dark:bg-slate-800 border border-[#E4E9E7] dark:border-slate-700 p-3.5">
                    <label className="flex items-start gap-2.5 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={saveToDocs}
                        onChange={(e) => setSaveToDocs(e.target.checked)}
                        className="mt-0.5 rounded border-[#E4E9E7] text-[#3B82F6] focus:ring-[#3B82F6] w-4 h-4 cursor-pointer"
                      />
                      <span className="text-xs text-[#7C8781] dark:text-slate-400 leading-snug">
                        <strong className="text-[#161D1A] dark:text-white block font-semibold">Save to Personal Vault</strong>
                        Archive retrieved scorecard in your student library.
                      </span>
                    </label>
                  </div>
                </div>

                {/* Error Banner */}
                {errorMsg && (
                  <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 text-red-700 dark:text-red-300 text-xs flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold">{errorMsg}</p>
                      <p className="mt-0.5 text-[11px] opacity-90">
                        You can also check directly via the Official Website link on the right.
                      </p>
                    </div>
                  </div>
                )}

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-12 px-4 rounded-xl bg-[#3B82F6] hover:bg-[#2563EB] disabled:opacity-50 text-white font-semibold text-sm shadow-cta transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Checking Official Examination Registry...</span>
                    </>
                  ) : (
                    <>
                      <Search className="w-4 h-4" />
                      <span>Check Score & Retrieve Marksheet</span>
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Verified Scorecard Display */}
            {resultData && (
              <div className="rounded-[1.125rem] bg-white dark:bg-slate-900 border border-[#E4E9E7] dark:border-slate-800 shadow-card overflow-hidden">
                <div className="bg-[#F5F7F6] dark:bg-slate-800/80 border-b border-[#E4E9E7] dark:border-slate-800 p-5 sm:p-6 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                  <div className="space-y-1">
                    <VerificationBadge verified={true} label="Verified scorecard ready" />
                    <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#161D1A] dark:text-white pt-1">
                      {resultData.candidate_name || "Candidate Scorecard"}
                    </h2>
                    <p className="text-xs text-[#7C8781] dark:text-slate-400">
                      {selectedExam?.name || "Official Examination Scorecard"}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={handlePrint}
                      className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#E4E9E7] dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 text-xs font-semibold text-[#161D1A] dark:text-slate-100 hover:bg-[#EDF0EF] transition-colors cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5 text-[#7C8781]" />
                      <span>Print</span>
                    </button>

                    {resultData.scorecard_pdf_url && (
                      <a
                        href={getFileUrl(resultData.scorecard_pdf_url)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#3B82F6] hover:bg-[#2563EB] px-4 text-xs font-semibold text-white shadow-cta transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download PDF</span>
                      </a>
                    )}
                  </div>
                </div>

                <div className="p-5 sm:p-6 space-y-5 text-xs">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 p-4 rounded-xl bg-[#F5F7F6] dark:bg-slate-800 border border-[#E4E9E7] dark:border-slate-700">
                    <div>
                      <span className="text-[#7C8781] dark:text-slate-400 block text-[11px]">Roll Number</span>
                      <span className="font-mono font-semibold text-[#161D1A] dark:text-white text-sm">{resultData.roll_number}</span>
                    </div>
                    <div>
                      <span className="text-[#7C8781] dark:text-slate-400 block text-[11px]">Total Score / Marks</span>
                      <span className="font-display font-semibold text-[#3B82F6] text-sm">{resultData.total_marks || "N/A"}</span>
                    </div>
                    <div>
                      <span className="text-[#7C8781] dark:text-slate-400 block text-[11px]">Percentage / Percentile</span>
                      <span className="font-display font-semibold text-[#161D1A] dark:text-white text-sm">
                        {resultData.percentage ? `${resultData.percentage}%` : resultData.percentile || "N/A"}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#7C8781] dark:text-slate-400 block text-[11px]">Qualifying Status</span>
                      <span className="font-semibold text-green-600 dark:text-green-400 text-sm">
                        {resultData.status || resultData.qualification_status || "QUALIFIED"}
                      </span>
                    </div>
                  </div>

                  {resultData.subject_marks && resultData.subject_marks.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="font-display font-semibold text-[#161D1A] dark:text-white text-xs uppercase tracking-wider">
                        Subject-wise Marks Breakdown
                      </h4>
                      <div className="rounded-xl border border-[#E4E9E7] dark:border-slate-800 overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-[#F5F7F6] dark:bg-slate-800 text-[#7C8781] dark:text-slate-300 font-semibold">
                            <tr>
                              <th className="p-3">Subject / Paper</th>
                              <th className="p-3">Max Marks</th>
                              <th className="p-3">Marks Obtained</th>
                              <th className="p-3">Grade</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#E4E9E7] dark:divide-slate-800">
                            {resultData.subject_marks.map((sub: any, idx: number) => (
                              <tr key={idx} className="hover:bg-[#F5F7F6]/60 dark:hover:bg-slate-800/40">
                                <td className="p-3 font-medium text-[#161D1A] dark:text-white">{sub.subject_name}</td>
                                <td className="p-3 font-mono text-[#7C8781]">{sub.max_marks || 100}</td>
                                <td className="p-3 font-mono font-semibold text-[#3B82F6]">{sub.marks_obtained}</td>
                                <td className="p-3 font-medium text-[#161D1A] dark:text-slate-200">{sub.grade || "-"}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {saveSuccess && (
                    <div className="p-3.5 rounded-xl bg-green-50 dark:bg-green-950/40 border border-green-200 dark:border-green-900/50 text-green-800 dark:text-green-300 flex items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
                        <span>Scorecard saved in your <strong>Personal Document Vault</strong>.</span>
                      </div>
                      <Link href="/dashboard" className="font-semibold text-green-700 dark:text-green-300 hover:underline shrink-0">
                        View in Vault →
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Frequently Asked Questions */}
            <div className="rounded-[1.125rem] bg-white dark:bg-slate-900 border border-[#E4E9E7] dark:border-slate-800 shadow-card p-6 space-y-4">
              <div className="border-b border-[#E4E9E7] dark:border-slate-800 pb-3">
                <h3 className="font-display text-base font-semibold text-[#161D1A] dark:text-white">
                  Frequently Asked Questions
                </h3>
                <p className="text-xs text-[#7C8781] dark:text-slate-400 mt-0.5">
                  Need help understanding your scorecard or finding your roll number?
                </p>
              </div>

              <div className="space-y-2 text-xs">
                {faqs.map((faq, i) => {
                  const isOpen = openFaqIndex === i;
                  return (
                    <div key={i} className="border border-[#E4E9E7] dark:border-slate-800 rounded-xl overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setOpenFaqIndex(isOpen ? null : i)}
                        className="w-full p-3.5 text-left font-semibold text-[#161D1A] dark:text-slate-100 hover:text-[#3B82F6] flex items-center justify-between transition-colors cursor-pointer"
                      >
                        <span>{faq.q}</span>
                        <ChevronDown className={`w-4 h-4 text-[#7C8781] shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                      </button>
                      {isOpen && (
                        <div className="px-3.5 pb-3.5 text-[#7C8781] dark:text-slate-400 leading-relaxed border-t border-[#E4E9E7] dark:border-slate-800 pt-2.5 bg-[#F5F7F6]/60 dark:bg-slate-800/40">
                          {faq.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT: Studio Side Rail (4 cols) */}
          <aside className="lg:col-span-4 space-y-5">
            {/* Hero Moment: Verification Status Card */}
            <div
              className="relative overflow-hidden rounded-[1.125rem] p-6 border border-[#E4E9E7] dark:border-slate-800 shadow-card dark:bg-slate-900"
              style={{ backgroundImage: "radial-gradient(120% 120% at 0% 0%, #EAF1FF 0%, #F1F6F4 45%, #EFF6F1 100%)" }}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-[#7C8781]">Verification</span>
                <ShieldCheck className="w-[18px] h-[18px] text-[#3B82F6]" />
              </div>
              <div className="mt-5 flex items-center gap-4">
                <div className="shrink-0 text-[#3B82F6]">
                  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Verification badge" width="76" height="76">
                    <g fill="currentColor">
                      <path d="M12 1.8 3.6 5v6.1c0 5.1 3.5 9.4 8.4 11.1 4.9-1.7 8.4-6 8.4-11.1V5L12 1.8Z" fillOpacity="0.15" />
                      <path d="M12 1.8 3.6 5v6.1c0 5.1 3.5 9.4 8.4 11.1 4.9-1.7 8.4-6 8.4-11.1V5L12 1.8Zm0 1.9 6.6 2.5v4.9c0 4.1-2.7 7.6-6.6 9.1-3.9-1.5-6.6-5-6.6-9.1V6.2L12 3.7Z" />
                      <path d="M10.7 15.3 7.4 12l1.4-1.4 1.9 1.9 4.5-4.5 1.4 1.4-5.9 5.9Z" />
                    </g>
                  </svg>
                </div>
                <div>
                  <p className="font-display text-3xl sm:text-4xl font-bold leading-none tracking-tight tabular-nums text-[#161D1A]">
                    {exams.length > 0 ? (
                      <>
                        {verifiedExamCount}
                        <span className="text-[#7C8781]/70 text-xl sm:text-2xl">/{exams.length}</span>
                      </>
                    ) : (
                      "—"
                    )}
                  </p>
                  <p className="mt-1.5 text-xs leading-snug text-[#7C8781]">
                    indexed boards linked to official source domains
                  </p>
                </div>
              </div>
              <div className="mt-5 flex items-center gap-4 border-t border-[#161D1A]/10 pt-4">
                <span className="inline-flex items-center gap-1.5 text-xs text-[#7C8781]">
                  <span className="h-2 w-2 rounded-full bg-[#34C08B]" /> Official URL
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs text-[#7C8781]">
                  <span className="h-2 w-2 rounded-full bg-[#F4C542]" /> Needs checking
                </span>
              </div>
            </div>

            {/* Selected Authority Gateway Card */}
            {selectedExam ? (
              <div className="rounded-[1.125rem] bg-white dark:bg-slate-900 border border-[#E4E9E7] dark:border-slate-800 shadow-card p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wide text-[#7C8781]">
                    Conducting Authority
                  </span>
                  <VerificationBadge
                    verified={Boolean(selectedExam.official_website)}
                    label={selectedExam.official_website ? "Verified" : "Pending URL"}
                  />
                </div>

                <div>
                  <h3 className="font-display font-semibold text-[#161D1A] dark:text-white text-base leading-snug">
                    {selectedExam.organization_name}
                  </h3>
                  <div className="mt-1 flex items-center gap-2 text-xs text-[#7C8781]">
                    <span className="font-mono font-medium text-[#161D1A] dark:text-slate-200">{selectedExam.organization_code}</span>
                    <span>·</span>
                    <span>{selectedExam.cycle} ({selectedExam.year})</span>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#F5F7F6] dark:bg-slate-800 text-xs space-y-1 text-[#7C8781] dark:text-slate-300">
                  <div className="flex items-center gap-1.5 font-semibold text-[#161D1A] dark:text-white">
                    <CheckCircle2 className="w-3.5 h-3.5 text-green-600" />
                    <span>Official domain routing</span>
                  </div>
                  <p className="text-[11px] leading-relaxed">
                    Official portals use domains such as <code className="font-mono">.gov.in</code>, <code className="font-mono">.nic.in</code>, or <code className="font-mono">.ac.in</code>.
                  </p>
                </div>

                {selectedExam.official_website && (
                  <a
                    href={selectedExam.official_website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full h-10 px-3.5 rounded-xl border border-[#E4E9E7] dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-[#F5F7F6] dark:hover:bg-slate-700 text-[#161D1A] dark:text-slate-100 font-semibold text-xs transition-colors flex items-center justify-between"
                  >
                    <span>Open official result portal</span>
                    <ExternalLink className="w-3.5 h-3.5 text-[#7C8781]" />
                  </a>
                )}
              </div>
            ) : (
              <div className="rounded-[1.125rem] bg-white dark:bg-slate-900 border border-[#E4E9E7] dark:border-slate-800 shadow-card p-5 text-center space-y-3">
                <div className="w-11 h-11 rounded-xl bg-[#F5F7F6] dark:bg-slate-800 text-[#3B82F6] mx-auto flex items-center justify-center">
                  <Sparkles className="w-5 h-5" />
                </div>
                <h3 className="font-display font-semibold text-[#161D1A] dark:text-white text-sm">
                  Browse boards by category
                </h3>
                <p className="text-xs text-[#7C8781] dark:text-slate-400 leading-relaxed">
                  Select School Boards, UPSC/SSC, Railways, Universities, Entrance Exams, or Banking portals.
                </p>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(true)}
                  className="inline-flex h-10 px-4 items-center justify-center rounded-xl bg-[#3B82F6] text-white font-semibold text-xs shadow-cta hover:bg-[#2563EB] transition-colors cursor-pointer"
                >
                  Open Examination Selector
                </button>
              </div>
            )}

            {/* Roll-number instructions */}
            <div className="rounded-[1.125rem] bg-white dark:bg-slate-900 border border-[#E4E9E7] dark:border-slate-800 p-5 shadow-card">
              <h3 className="font-display text-sm font-semibold text-[#161D1A] dark:text-white">
                Roll-number instructions
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#7C8781] dark:text-slate-400">
                Each board asks for a different combination. Keep these ready before you open the official page.
              </p>
              <div className="mt-4 space-y-2.5">
                <div className="flex items-center gap-3 rounded-xl bg-[#F5F7F6] dark:bg-slate-800 p-3">
                  <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-500">
                    <Hash className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#161D1A] dark:text-white">Roll number + Date of birth</p>
                    <p className="text-[11px] text-[#7C8781] dark:text-slate-400">SSC, IBPS, SBI</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-xl bg-[#F5F7F6] dark:bg-slate-800 p-3">
                  <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-violet-50 dark:bg-violet-950/60 text-violet-500">
                    <UserRound className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#161D1A] dark:text-white">Roll number only</p>
                    <p className="text-[11px] text-[#7C8781] dark:text-slate-400">UPSC, CTET</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-xl bg-[#F5F7F6] dark:bg-slate-800 p-3">
                  <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-green-50 dark:bg-green-950/60 text-green-600">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#161D1A] dark:text-white">Registration no. + DOB</p>
                    <p className="text-[11px] text-[#7C8781] dark:text-slate-400">RRB, State PSC</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Privacy note */}
            <div className="rounded-[1.125rem] bg-[#F5F7F6] dark:bg-slate-900 border border-[#E4E9E7] dark:border-slate-800 p-5">
              <div className="flex items-start gap-3">
                <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white dark:bg-slate-800 text-[#161D1A] dark:text-white shadow-card">
                  <Lock className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-semibold text-[#161D1A] dark:text-white">Independent guide &amp; privacy</h3>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#7C8781] dark:text-slate-400">
                    ExamHub India is an independent student guide and does not represent any government body. Official board pages open directly at their verified source.
                  </p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Examination Selector Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
          <div
            onClick={() => {
              setIsModalOpen(false);
              setActiveCategoryDrilldown(null);
            }}
            className="fixed inset-0 bg-[#161D1A]/50 backdrop-blur-sm transition-opacity"
          />

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-[1.125rem] shadow-2xl border border-[#E4E9E7] dark:border-slate-800 overflow-hidden z-10 flex flex-col max-h-[85vh]"
          >
            <div className="p-5 border-b border-[#E4E9E7] dark:border-slate-800 flex items-center justify-between bg-[#F5F7F6] dark:bg-slate-800/80">
              <div className="flex items-center gap-2.5">
                {activeCategoryDrilldown && (
                  <button
                    type="button"
                    onClick={() => setActiveCategoryDrilldown(null)}
                    className="p-1.5 rounded-lg hover:bg-[#E4E9E7] dark:hover:bg-slate-700 text-[#7C8781] transition-colors mr-1 cursor-pointer"
                    title="Back to Categories"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                )}
                <div className="w-9 h-9 rounded-xl bg-[#3B82F6] text-white flex items-center justify-center shadow-sm">
                  <Search className="w-4 h-4" />
                </div>
                <div>
                  <h3 id="modal-title" className="font-display text-base sm:text-lg font-semibold text-[#161D1A] dark:text-white">
                    {activeCategoryDrilldown
                      ? `${MODAL_CATEGORIES.find(c => c.id === activeCategoryDrilldown)?.name} Examinations`
                      : "Find Your Examination"}
                  </h3>
                  <p className="text-[11px] text-[#7C8781] dark:text-slate-400">
                    {activeCategoryDrilldown
                      ? "Select your target board or examination below"
                      : "Search by keyword or choose an examination category"}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsModalOpen(false);
                  setActiveCategoryDrilldown(null);
                }}
                className="p-2 rounded-xl text-[#7C8781] hover:text-[#161D1A] dark:hover:text-white hover:bg-[#E4E9E7]/60 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                title="Close (Esc)"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 border-b border-[#E4E9E7] dark:border-slate-800 bg-white dark:bg-slate-900">
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7C8781]" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={modalSearch}
                  onChange={(e) => {
                    setModalSearch(e.target.value);
                    if (e.target.value.trim()) {
                      setActiveCategoryDrilldown(null);
                    }
                  }}
                  placeholder="Search exam or board..."
                  className="w-full h-11 pl-10 pr-14 rounded-xl border border-[#E4E9E7] dark:border-slate-700 bg-[#F5F7F6] dark:bg-slate-800 text-sm font-medium text-[#161D1A] dark:text-white placeholder:text-[#7C8781] focus:outline-none focus:border-[#3B82F6]/40 focus:bg-white dark:focus:bg-slate-900 focus:ring-2 focus:ring-[#3B82F6]/15 transition-all"
                />
                {modalSearch && (
                  <button
                    type="button"
                    onClick={() => setModalSearch("")}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-[#7C8781] hover:text-[#161D1A] cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 text-xs flex-1">
              {modalSearch.trim() ? (
                <div className="space-y-2">
                  <div className="text-[11px] font-semibold text-[#7C8781] uppercase tracking-wider">
                    Search Results ({modalSearchResults.length})
                  </div>
                  {modalSearchResults.length === 0 ? (
                    <div className="text-center py-8 text-[#7C8781]">
                      <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-60" />
                      <p className="font-semibold text-[#161D1A] dark:text-white text-sm">No matching examinations found.</p>
                      <p className="text-xs mt-1">Try searching with a broader keyword (e.g. &quot;SSC&quot;, &quot;Class 10&quot;).</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {modalSearchResults.map((exam) => (
                        <div
                          key={exam.id}
                          onClick={() => handleSelectExamFromModal(exam.id)}
                          className="p-3.5 rounded-xl bg-[#F5F7F6] dark:bg-slate-800 hover:bg-[#3B82F6]/5 border border-[#E4E9E7] dark:border-slate-700 hover:border-[#3B82F6]/40 transition-all flex items-center justify-between cursor-pointer group"
                        >
                          <div className="space-y-0.5 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-semibold text-[#3B82F6] text-xs">
                                {exam.organization_code}
                              </span>
                              <span className="text-[10px] text-[#7C8781]">
                                Cycle: {exam.cycle} ({exam.year})
                              </span>
                            </div>
                            <h4 className="font-display font-semibold text-[#161D1A] dark:text-white text-sm group-hover:text-[#3B82F6] transition-colors truncate">
                              {exam.name}
                            </h4>
                            <p className="text-[11px] text-[#7C8781] truncate">{exam.organization_name}</p>
                          </div>
                          <ChevronRight className="w-4 h-4 text-[#7C8781] group-hover:text-[#3B82F6] shrink-0" />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : activeCategoryDrilldown ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-[#E4E9E7] dark:border-slate-800">
                    <span className="text-[11px] font-semibold text-[#7C8781] uppercase tracking-wider">
                      Available Examinations ({categoryExams.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveCategoryDrilldown(null)}
                      className="text-xs font-semibold text-[#3B82F6] hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Back to Categories</span>
                    </button>
                  </div>

                  {categoryExams.length === 0 ? (
                    <div className="text-center py-8 text-[#7C8781]">
                      <p className="font-semibold text-[#161D1A] dark:text-white">No examinations indexed yet in this category.</p>
                      <button
                        type="button"
                        onClick={() => setActiveCategoryDrilldown(null)}
                        className="mt-2 text-xs text-[#3B82F6] font-semibold underline cursor-pointer"
                      >
                        Return to categories
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {categoryExams.map((exam) => (
                        <div
                          key={exam.id}
                          onClick={() => handleSelectExamFromModal(exam.id)}
                          className="p-3.5 rounded-xl bg-[#F5F7F6] dark:bg-slate-800 hover:bg-[#3B82F6]/5 border border-[#E4E9E7] dark:border-slate-700 hover:border-[#3B82F6]/40 transition-all flex items-center justify-between cursor-pointer group"
                        >
                          <div className="space-y-0.5 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-semibold text-[#3B82F6] text-xs">
                                {exam.organization_code}
                              </span>
                              <span className="text-[10px] text-[#7C8781]">
                                Cycle: {exam.cycle} ({exam.year})
                              </span>
                            </div>
                            <h4 className="font-display font-semibold text-[#161D1A] dark:text-white text-sm group-hover:text-[#3B82F6] transition-colors truncate">
                              {exam.name}
                            </h4>
                            <p className="text-[11px] text-[#7C8781] truncate">{exam.organization_name}</p>
                          </div>
                          <ChevronRight className="w-4 h-4 text-[#7C8781] group-hover:text-[#3B82F6] shrink-0" />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="text-[11px] font-semibold text-[#7C8781] uppercase tracking-wider">
                    Browse by Examination Category
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {MODAL_CATEGORIES.map((cat) => {
                      const Icon = cat.icon;
                      const count = exams.filter(e => matchesModalCategory(e, cat.id)).length;
                      return (
                        <div
                          key={cat.id}
                          onClick={() => setActiveCategoryDrilldown(cat.id)}
                          className="p-4 rounded-[1.125rem] border border-[#E4E9E7] dark:border-slate-700 bg-[#F5F7F6] dark:bg-slate-800 hover:border-[#3B82F6]/40 hover:bg-white dark:hover:bg-slate-800/70 transition-all cursor-pointer group flex items-start gap-3.5 shadow-card"
                        >
                          <div className={`p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-[#E4E9E7] dark:border-slate-700 shrink-0 ${cat.accentColor}`}>
                            <Icon className="w-5 h-5" />
                          </div>
                          <div className="space-y-1 flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <h4 className="font-display font-semibold text-[#161D1A] dark:text-white text-sm group-hover:text-[#3B82F6] transition-colors truncate">
                                {cat.name}
                              </h4>
                              <span className="font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 text-[#7C8781] border border-[#E4E9E7] dark:border-slate-700 shrink-0">
                                {count}
                              </span>
                            </div>
                            <p className="text-[11px] text-[#7C8781] dark:text-slate-400 leading-relaxed">
                              {cat.shortDesc}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-[#E4E9E7] dark:border-slate-800 bg-[#F5F7F6] dark:bg-slate-800/80 flex items-center justify-between text-xs text-[#7C8781]">
              <span>Press <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border border-[#E4E9E7] dark:border-slate-700 font-mono text-[10px]">Esc</kbd> to close</span>
              <button
                type="button"
                onClick={() => {
                  setIsModalOpen(false);
                  setActiveCategoryDrilldown(null);
                }}
                className="font-semibold text-[#161D1A] dark:text-white hover:text-[#3B82F6] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
