"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Info } from "lucide-react";
import BrandLogo from "@/components/BrandLogo";

export default function Footer() {
  const pathname = usePathname();
  const isStudentWorkspace = pathname?.startsWith("/dashboard") || pathname?.startsWith("/student");
  if (isStudentWorkspace || pathname?.startsWith("/admin") || pathname?.startsWith("/institution") || pathname?.startsWith("/auth/")) return null;

  return (
    <footer className="mt-20 border-t border-white/80 bg-white/75 pb-24 pt-14 text-xs text-[#435D7B] shadow-[0_-18px_50px_-45px_rgba(17,42,78,0.3)] backdrop-blur-xl transition-colors md:pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Main Footer Grid */}
        <div className="mb-12 grid grid-cols-1 gap-9 md:grid-cols-4 md:gap-8">
          
          {/* Brand & Purpose */}
          <div className="md:col-span-1 space-y-3">
            <Link href="/" aria-label="Exam Signal IN home" className="inline-flex rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#245FDB]">
              <BrandLogo size={34} />
            </Link>
            <p className="text-xs text-[#62748C] leading-relaxed">
              A student-first independent guide for examination timetables, results, jobs, and study resources across India.
            </p>
          </div>

          {/* Directory Links */}
          <div>
            <h4 className="mb-4 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#152B4B]">
              Explore Topics
            </h4>
            <ul className="space-y-2">
              <li>
                <Link href="/updates/exams" className="hover:text-[#245FDB] transition-colors">
                  Upcoming Examinations
                </Link>
              </li>
              <li>
                <Link href="/results" className="hover:text-[#245FDB] transition-colors">
                  Examination Results
                </Link>
              </li>
              <li>
                <Link href="/jobs" className="hover:text-[#245FDB] transition-colors">
                  Government & Public Jobs
                </Link>
              </li>
              <li>
                <Link href="/jobs/it" className="hover:text-[#245FDB] transition-colors">
                  IT & Tech Careers
                </Link>
              </li>
              <li>
                <Link href="/official-websites" className="hover:text-[#245FDB] transition-colors">
                  Official Portal Directory
                </Link>
              </li>
            </ul>
          </div>

          {/* Academic Help */}
          <div>
            <h4 className="mb-4 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#152B4B]">
              Learning & Support
            </h4>
            <ul className="space-y-2">
              <li>
                <Link href="/school" className="hover:text-[#245FDB] transition-colors">
                  Classes 6–12 Notes & Syllabus
                </Link>
              </li>
              <li>
                <Link href="/university" className="hover:text-[#245FDB] transition-colors">
                  University Question Papers
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#245FDB] transition-colors">
                  About Exam Signal IN
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#245FDB] transition-colors">
                  Report an Issue or Broken Link
                </Link>
              </li>
            </ul>
          </div>

          {/* Transparency & Legal */}
          <div>
            <h4 className="mb-4 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#152B4B]">
              Trust & Guidelines
            </h4>
            <ul className="space-y-2">
              <li>
                <Link href="/terms" className="hover:text-[#245FDB] transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-[#245FDB] transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/admin/login" className="text-slate-400 hover:text-slate-600 transition-colors">
                  Staff / Admin Login
                </Link>
              </li>
            </ul>
          </div>

        </div>

        {/* Regulatory & Disclaimer Callout */}
        <div className="mb-7 rounded-2xl border border-blue-100/80 bg-gradient-to-br from-[#F4F8FF] to-white/85 p-5 text-[11.5px] leading-relaxed text-[#526983] shadow-sm">
          <div className="flex items-start gap-2.5">
            <Info className="w-4 h-4 text-[#245FDB] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <strong className="text-[#152B4B]">Disclaimer:</strong> Exam Signal IN is an educational aggregator and information directory. It is not affiliated with, endorsed by, or representing any government entity or recruitment agency. All registered trademarks, logos, and examination names belong to their respective authorities. Users are always directed to verify official rules, fees, and application procedures directly on the concerned authority's portal.
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-[#E8EDF4] pt-5 text-[11px] text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} Exam Signal IN. Built for students across India.</p>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="hover:text-[#152B4B]">Privacy</Link>
            <Link href="/terms" className="hover:text-[#152B4B]">Terms</Link>
            <Link href="/contact" className="hover:text-[#152B4B]">Contact</Link>
          </div>
        </div>

      </div>
    </footer>
  );
}
