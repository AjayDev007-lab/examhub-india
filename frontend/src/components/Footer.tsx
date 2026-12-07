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
    <footer className="mt-16 border-t border-[#E4E9E7] bg-[#F5F7F6] pb-24 pt-12 text-xs text-[#7C8781] transition-colors dark:border-[#263754] dark:bg-[#0D1730] dark:text-[#A8B6CC] md:pb-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="space-y-3">
            <Link href="/" aria-label="ExamHub India home" className="inline-flex rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]">
              <BrandLogo size={32} />
            </Link>
            <p className="text-xs text-[#7C8781] dark:text-[#A8B6CC] leading-relaxed">
              ExamHub India is an independent portal. We do not host official documents. Always confirm details on the official website.
            </p>
          </div>

          <div>
            <h4 className="mb-3 font-display text-xs font-semibold uppercase tracking-wider text-[#161D1A] dark:text-white">
              Explore
            </h4>
            <ul className="space-y-2">
              <li><Link href="/jobs" className="hover:text-[#161D1A] dark:hover:text-white">Government Jobs</Link></li>
              <li><Link href="/updates/exams" className="hover:text-[#161D1A] dark:hover:text-white">Exam Calendar & Dates</Link></li>
              <li><Link href="/results" className="hover:text-[#161D1A] dark:hover:text-white">Examination Results</Link></li>
              <li><Link href="/jobs/it" className="hover:text-[#161D1A] dark:hover:text-white">IT & Tech Careers</Link></li>
              <li><Link href="/official-websites" className="hover:text-[#161D1A] dark:hover:text-white">Official Portals</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 font-display text-xs font-semibold uppercase tracking-wider text-[#161D1A] dark:text-white">
              Study Resources
            </h4>
            <ul className="space-y-2">
              <li><Link href="/school" className="hover:text-[#161D1A] dark:hover:text-white">School Learning (Classes 6–12)</Link></li>
              <li><Link href="/university" className="hover:text-[#161D1A] dark:hover:text-white">University Question Papers</Link></li>
              <li><Link href="/about" className="hover:text-[#161D1A] dark:hover:text-white">About</Link></li>
              <li><Link href="/contact" className="hover:text-[#161D1A] dark:hover:text-white">Contact / Report Link</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 font-display text-xs font-semibold uppercase tracking-wider text-[#161D1A] dark:text-white">
              Trust & Guidelines
            </h4>
            <ul className="space-y-2">
              <li><Link href="/terms" className="hover:text-[#161D1A] dark:hover:text-white">Terms of Service</Link></li>
              <li><Link href="/privacy" className="hover:text-[#161D1A] dark:hover:text-white">Privacy Policy</Link></li>
              <li><Link href="/admin/login" className="opacity-70 hover:opacity-100 hover:text-[#161D1A] dark:hover:text-white">Staff / Admin Sign In</Link></li>
            </ul>
          </div>
        </div>

        <div className="mb-6 rounded-[1.125rem] border border-[#E4E9E7] bg-white p-4 text-[11.5px] leading-relaxed text-[#7C8781] shadow-[0_1px_2px_rgba(22,29,26,0.05),0_1px_1px_rgba(22,29,26,0.03)] dark:border-[#263754] dark:bg-[#111D38] dark:text-[#A8B6CC]">
          <div className="flex items-start gap-2.5">
            <Info className="w-4 h-4 text-[#3B82F6] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <strong className="text-[#161D1A] dark:text-white">Disclaimer:</strong> ExamHub India (Exam Signal IN) is an independent educational directory and is not affiliated with any government agency, recruitment commission, or examination board. Users should always confirm rules, fees, and dates on the official website.
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-3 border-t border-[#E4E9E7] pt-4 text-[11px] text-[#7C8781] dark:border-[#263754] dark:text-[#A8B6CC] sm:flex-row">
          <p>© {new Date().getFullYear()} ExamHub India. Independent portal, not affiliated with any government body.</p>
          <div className="flex items-center gap-5">
            <Link href="/about" className="hover:text-[#161D1A] dark:hover:text-white">About</Link>
            <Link href="/contact" className="hover:text-[#161D1A] dark:hover:text-white">Contact</Link>
            <Link href="/privacy" className="hover:text-[#161D1A] dark:hover:text-white">Privacy</Link>
            <Link href="/terms" className="hover:text-[#161D1A] dark:hover:text-white">Terms</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
