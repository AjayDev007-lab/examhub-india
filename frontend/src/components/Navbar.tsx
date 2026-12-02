"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  FileText, Briefcase, Award, BookOpen, GraduationCap,
  Globe, LogIn, User, Search, Bookmark, Menu, X, ArrowRight
} from "lucide-react";
import BrandLogo from "@/components/BrandLogo";
import ThemeToggle from "@/components/ThemeToggle";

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
  const isPrivatePage = pathname?.startsWith("/admin") || pathname?.startsWith("/institution") || pathname?.startsWith("/dashboard") || pathname?.startsWith("/student");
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
      <div className="border-b border-[#24436a] bg-[#122744] px-4 py-2 text-center text-[11px] font-medium text-blue-100 sm:text-xs">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 leading-relaxed">
          <span className="shrink-0 rounded-full bg-white/10 px-2.5 py-1 font-bold text-white">Independent guide</span>
          <span>Exam Signal IN is not a government agency. Confirm dates and eligibility on the official portal.</span>
        </div>
      </div>

      {/* Main Header */}
      <header className="sticky top-0 z-40 border-b border-white/70 bg-white/80 shadow-[0_8px_30px_-25px_rgba(15,35,70,0.6)] backdrop-blur-2xl transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex min-h-[76px] items-center justify-between gap-4 py-3">
            
            {/* Brand Logo */}
            <Link href="/" aria-label="Exam Signal IN home" className="group transition-transform hover:scale-[1.02]">
              <BrandLogo size={40} tagline="A clear guide to what’s next" large hideTaglineOnMobile />
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-1 lg:gap-2">
              {navLinks.map((link) => {
                const isActive = pathname === link.href || (link.href !== "/" && pathname?.startsWith(link.href));
                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    className={`rounded-full px-3.5 py-2.5 text-xs font-bold transition-all lg:text-sm ${
                      isActive
                        ? "bg-[#EAF1FF] text-[#245FDB] shadow-[inset_0_0_0_1px_rgba(49,95,232,0.1)]"
                        : "text-[#435D7B] hover:bg-white/85 hover:text-[#152B4B]"
                    }`}
                  >
                    {link.name}
                  </Link>
                );
              })}
            </nav>

            {/* Desktop Account / Action Buttons */}
            <div className="hidden md:flex items-center gap-2">
              <ThemeToggle />
              <Link
                href="/search"
                className="rounded-full border border-[#e3eaf4] bg-white/60 p-2.5 text-[#62748C] shadow-sm transition-all hover:border-blue-200 hover:bg-white hover:text-[#245FDB]"
                title="Search exams, results, and jobs"
                aria-label="Search"
              >
                <Search className="w-4 h-4" />
              </Link>

              {currentUser ? (
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 rounded-full border border-[#D9E2EF] bg-white/75 px-4 py-2.5 text-xs font-bold text-[#152B4B] shadow-sm transition-all hover:border-blue-200 hover:bg-white hover:shadow-md"
                >
                  <User className="w-3.5 h-3.5 text-[#245FDB]" />
                  <span>My Account</span>
                </Link>
              ) : (
                <Link
                  href="/auth/login"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#D9E2EF] bg-white/75 px-4 py-2.5 text-xs font-bold text-[#152B4B] shadow-sm transition-all hover:border-blue-200 hover:bg-white hover:shadow-md"
                >
                  <LogIn className="w-3.5 h-3.5 text-[#245FDB]" />
                  <span>Student Sign In</span>
                </Link>
              )}
            </div>

            {/* Mobile Hamburger Button */}
            <div className="flex md:hidden items-center gap-1">
              <ThemeToggle />
              <Link
                href="/search"
                className="rounded-full border border-[#e3eaf4] bg-white/60 p-2.5 text-[#62748C] shadow-sm"
                aria-label="Search"
              >
                <Search className="w-5 h-5" />
              </Link>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="rounded-full border border-[#e3eaf4] bg-white/70 p-2.5 text-[#152B4B] shadow-sm hover:bg-white focus-visible:ring-2 focus-visible:ring-[#245FDB]"
                aria-label="Toggle navigation menu"
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>

          </div>
        </div>

        {/* Mobile Flyout Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden space-y-2 border-t border-white/70 bg-white/95 px-4 pb-6 pt-4 shadow-xl backdrop-blur-2xl">
            <div className="space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  aria-current={pathname === link.href || pathname?.startsWith(`${link.href}/`) ? "page" : undefined}
                  className={`block rounded-2xl px-4 py-3 text-sm font-bold transition-colors ${pathname === link.href || pathname?.startsWith(`${link.href}/`) ? "bg-[#EAF1FF] text-[#245FDB]" : "text-[#152B4B] hover:bg-[#F2F7FF] hover:text-[#245FDB]"}`}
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
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#245FDB] py-3 text-sm font-bold text-white shadow-lg shadow-blue-500/20"
                >
                  <User className="w-4 h-4" />
                  <span>My Account</span>
                </Link>
              ) : (
                <Link
                  href="/auth/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#245FDB] py-3 text-sm font-bold text-white shadow-lg shadow-blue-500/20"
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
