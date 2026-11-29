"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Info } from "lucide-react";

export default function Footer() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin") || pathname?.startsWith("/institution") || pathname?.startsWith("/auth/")) return null;

  return (
    <footer className="bg-white border-t border-[#E8EDF4] text-[#435D7B] text-xs pt-12 pb-24 md:pb-12 mt-16 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          
          {/* Brand & Purpose */}
          <div className="md:col-span-1 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#245FDB] flex items-center justify-center text-white font-black text-sm">
                EH
              </div>
              <span className="text-base font-extrabold text-[#152B4B] tracking-tight">
                ExamHub <span className="text-[#245FDB]">India</span>
              </span>
            </div>
            <p className="text-xs text-[#62748C] leading-relaxed">
              A student-first independent guide for examination timetables, results, jobs, and study resources across India.
            </p>
          </div>

          {/* Directory Links */}
          <div>
            <h4 className="font-bold text-[#152B4B] uppercase tracking-wider text-[11px] mb-3">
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
            <h4 className="font-bold text-[#152B4B] uppercase tracking-wider text-[11px] mb-3">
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
                  About ExamHub Guide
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
            <h4 className="font-bold text-[#152B4B] uppercase tracking-wider text-[11px] mb-3">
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
        <div className="rounded-xl bg-[#F0F5FB] border border-[#D9E4F2] p-4 text-[11.5px] text-[#526983] leading-relaxed mb-6">
          <div className="flex items-start gap-2.5">
            <Info className="w-4 h-4 text-[#245FDB] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <strong className="text-[#152B4B]">Disclaimer:</strong> ExamHub India is an educational aggregator and information directory. It is not affiliated with, endorsed by, or representing any government entity or recruitment agency. All registered trademarks, logos, and examination names belong to their respective authorities. Users are always directed to verify official rules, fees, and application procedures directly on the concerned authority's portal.
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-4 border-t border-[#E8EDF4] flex flex-col sm:flex-row items-center justify-between gap-3 text-slate-500 text-[11px]">
          <p>© {new Date().getFullYear()} ExamHub India. Built for students across India.</p>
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
