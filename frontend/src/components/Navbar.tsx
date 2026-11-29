"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  FileText, Briefcase, Award, BookOpen, GraduationCap,
  Globe, LogIn, User, Search, Bookmark, Menu, X, ArrowRight
} from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const userStr = localStorage.getItem("examhub_user");
    if (userStr) {
      try {
        setCurrentUser(JSON.parse(userStr));
      } catch (_) {}
    }
  }, [pathname]);

  // Keep the public navigation out of account, admin, and institution portals.
  const isPrivatePage = pathname?.startsWith("/admin") || pathname?.startsWith("/institution");
  const isAuthPage = pathname === "/auth/login" || pathname === "/student/login" || pathname?.startsWith("/auth/");
  if (isAuthPage || isPrivatePage) return null;

  const navLinks = [
    { name: "Exams & Dates", href: "/updates/exams" },
    { name: "Results", href: "/results" },
    { name: "Jobs", href: "/jobs" },
    { name: "Official Portals", href: "/official-websites" },
    { name: "Study Help", href: "/school" },
  ];

  return (
    <>
      {/* Top Banner Notice: Clarifies Independent Student Guide status */}
      <div className="bg-[#EEF4FD] border-b border-[#D8E4F6] text-[#2F4A6E] text-[11.5px] py-1.5 px-4 text-center font-medium">
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-2">
          <span className="font-bold text-[#152B4B]">Independent Guide:</span>
          <span>ExamHub is not an official government agency. Always confirm dates and eligibility on the official portal.</span>
        </div>
      </div>

      {/* Main Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E8EDF4] transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-18 py-3">
            
            {/* Brand Logo */}
            <Link href="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 rounded-xl bg-[#245FDB] flex items-center justify-center text-white shadow-sm shadow-blue-500/20 group-hover:scale-105 transition-transform">
                <svg className="w-6 h-6" viewBox="0 0 38 38" fill="none">
                  <path d="M10 13h18M10 19h13M10 25h15" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
                  <circle cx="28" cy="27" r="5" fill="#F4B740" stroke="#fff" strokeWidth="1.5" />
                </svg>
              </div>
              <div>
                <span className="text-lg sm:text-xl font-extrabold text-[#152B4B] tracking-tight block leading-none">
                  ExamHub <span className="text-[#245FDB]">India</span>
                </span>
                <span className="text-[11px] text-[#62748C] font-medium hidden sm:block mt-0.5">
                  A clear guide to what’s next
                </span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-1 lg:gap-2">
              {navLinks.map((link) => {
                const isActive = pathname === link.href || (link.href !== "/" && pathname?.startsWith(link.href));
                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    className={`px-3 py-2 rounded-xl text-xs lg:text-sm font-semibold transition-all ${
                      isActive
                        ? "bg-[#EAF1FF] text-[#245FDB]"
                        : "text-[#435D7B] hover:text-[#152B4B] hover:bg-slate-100/70"
                    }`}
                  >
                    {link.name}
                  </Link>
                );
              })}
            </nav>

            {/* Desktop Account / Action Buttons */}
            <div className="hidden md:flex items-center gap-2">
              <Link
                href="/search"
                className="p-2 text-[#62748C] hover:text-[#152B4B] rounded-xl hover:bg-slate-100 transition-colors"
                title="Search exams, results, and jobs"
                aria-label="Search"
              >
                <Search className="w-4 h-4" />
              </Link>

              {currentUser ? (
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-[#D9E2EF] text-[#152B4B] text-xs font-bold hover:bg-slate-50 transition-colors shadow-sm"
                >
                  <User className="w-3.5 h-3.5 text-[#245FDB]" />
                  <span>My Account</span>
                </Link>
              ) : (
                <Link
                  href="/auth/login"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#D9E2EF] text-[#152B4B] text-xs font-bold hover:bg-slate-50 transition-colors shadow-sm"
                >
                  <LogIn className="w-3.5 h-3.5 text-[#245FDB]" />
                  <span>Student Sign In</span>
                </Link>
              )}
            </div>

            {/* Mobile Hamburger Button */}
            <div className="flex md:hidden items-center gap-1">
              <Link
                href="/search"
                className="p-2 text-[#62748C] hover:text-[#152B4B] rounded-lg"
                aria-label="Search"
              >
                <Search className="w-5 h-5" />
              </Link>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 text-[#152B4B] rounded-lg hover:bg-slate-100 focus:outline-none"
                aria-label="Toggle navigation menu"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>

          </div>
        </div>

        {/* Mobile Flyout Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#E8EDF4] bg-white px-4 pt-3 pb-6 space-y-2">
            <div className="space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2.5 rounded-xl text-sm font-bold text-[#152B4B] hover:bg-[#F2F7FF] hover:text-[#245FDB]"
                >
                  {link.name}
                </Link>
              ))}
            </div>

            <div className="pt-3 border-t border-[#E8EDF4] flex flex-col gap-2">
              {currentUser ? (
                <Link
                  href="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#245FDB] text-white text-sm font-bold shadow-sm"
                >
                  <User className="w-4 h-4" />
                  <span>My Account</span>
                </Link>
              ) : (
                <Link
                  href="/auth/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#245FDB] text-white text-sm font-bold shadow-sm"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Sign In / Create Account</span>
                </Link>
              )}
            </div>
          </div>
        )}
      </header>
    </>
  );
}
