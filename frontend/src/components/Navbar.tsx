"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LogIn, User, Search, Menu, X, ShieldCheck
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
    { name: "Jobs", href: "/jobs" },
    { name: "Exams", href: "/updates/exams" },
    { name: "Results", href: "/results" },
    { name: "Study Resources", href: "/school" },
    { name: "Official Portals", href: "/official-websites" },
  ];

  return (
    <>
      {/* Independent Portal Notice Strip */}
      <div className="border-b border-[#E4E9E7] bg-[#F5F7F6] px-4 py-1.5 text-center text-[11px] font-medium text-[#7C8781] dark:border-[#263754] dark:bg-[#0D1730] dark:text-[#A8B6CC] sm:text-xs">
        <div className="mx-auto flex max-w-6xl items-center justify-center gap-2 leading-relaxed">
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#E4E9E7] bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#161D1A] dark:border-[#263754] dark:bg-[#111D38] dark:text-white">
            <ShieldCheck className="h-3 w-3 text-green-600 dark:text-emerald-400" aria-hidden="true" />
            Independent guide
          </span>
          <span className="truncate sm:whitespace-normal">ExamHub India is not affiliated with any government body. Always verify on the official website.</span>
        </div>
      </div>

      {/* Main Studio Header */}
      <header className="sticky top-0 z-40 border-b border-[#E4E9E7] bg-white/95 backdrop-blur-md transition-colors dark:border-[#263754] dark:bg-[#0B142B]/95">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex min-h-[68px] items-center justify-between gap-4 py-2.5">
            {/* Brand Logo */}
            <Link href="/" aria-label="ExamHub India home" className="group transition-transform hover:scale-[1.01] shrink-0">
              <BrandLogo size={36} tagline="Independent student guide" large hideTaglineOnMobile />
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-1 lg:gap-2" aria-label="Primary navigation">
              {navLinks.map((link) => {
                const isActive = pathname === link.href || (link.href !== "/" && pathname?.startsWith(link.href));
                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    className={`rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-[#F5F7F6] text-[#161D1A] font-semibold dark:bg-[#172641] dark:text-white"
                        : "text-[#7C8781] hover:text-[#161D1A] hover:bg-[#F5F7F6]/70 dark:text-[#A8B6CC] dark:hover:text-white dark:hover:bg-[#172641]/60"
                    }`}
                  >
                    {link.name}
                  </Link>
                );
              })}
            </nav>

            {/* Desktop Search Pill + Auth Actions */}
            <div className="hidden md:flex items-center gap-2.5">
              <Link
                href="/search"
                className="hidden lg:inline-flex items-center gap-2 rounded-[1.125rem] border border-[#E4E9E7] bg-[#F5F7F6] px-3 py-1.5 text-xs text-[#7C8781] transition-colors hover:border-[#161D1A]/20 hover:text-[#161D1A] dark:border-[#263754] dark:bg-[#172641] dark:text-[#A8B6CC] dark:hover:text-white"
                title="Search jobs, exams, results"
              >
                <Search className="h-3.5 w-3.5 shrink-0" />
                <span>Search jobs, exams, results…</span>
                <kbd className="rounded border border-[#E4E9E7] bg-white px-1.5 py-0.5 font-mono text-[10px] text-[#7C8781] dark:border-[#263754] dark:bg-[#111D38] dark:text-[#A8B6CC]">⌘K</kbd>
              </Link>
              <Link
                href="/search"
                className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E4E9E7] bg-[#F5F7F6] text-[#7C8781] hover:text-[#161D1A] dark:border-[#263754] dark:bg-[#172641] dark:text-[#A8B6CC]"
                aria-label="Search"
              >
                <Search className="h-4 w-4" />
              </Link>

              <ThemeToggle />

              {currentUser ? (
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 rounded-[1.125rem] bg-[#161D1A] px-3.5 py-2 text-xs font-semibold text-[#EDF0EF] transition-colors hover:bg-[#161D1A]/90 dark:bg-[#3B82F6] dark:text-white"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>Dashboard</span>
                </Link>
              ) : (
                <div className="flex items-center gap-2">
                  <Link
                    href="/auth/login"
                    className="rounded-xl px-2.5 py-2 text-xs font-medium text-[#7C8781] hover:text-[#161D1A] dark:text-[#A8B6CC] dark:hover:text-white"
                  >
                    Sign in
                  </Link>
                  <Link
                    href="/auth/register"
                    className="inline-flex items-center gap-1.5 rounded-[1.125rem] bg-[#161D1A] px-3.5 py-2 text-xs font-semibold text-[#EDF0EF] transition-colors hover:bg-[#161D1A]/90 dark:bg-[#3B82F6] dark:text-white"
                  >
                    <span>Sign up</span>
                  </Link>
                </div>
              )}
            </div>

            {/* Mobile Controls */}
            <div className="flex md:hidden items-center gap-1.5">
              <ThemeToggle />
              <Link
                href="/search"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E4E9E7] bg-[#F5F7F6] text-[#7C8781] dark:border-[#263754] dark:bg-[#172641] dark:text-[#A8B6CC]"
                aria-label="Search"
              >
                <Search className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E4E9E7] bg-[#F5F7F6] text-[#161D1A] hover:bg-[#EDF0EF] dark:border-[#263754] dark:bg-[#172641] dark:text-white"
                aria-label="Toggle navigation menu"
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Flyout Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden space-y-2 border-t border-[#E4E9E7] bg-white px-4 pb-6 pt-4 shadow-lg dark:border-[#263754] dark:bg-[#111D38]">
            <div className="space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  aria-current={pathname === link.href || pathname?.startsWith(`${link.href}/`) ? "page" : undefined}
                  className={`block rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                    pathname === link.href || pathname?.startsWith(`${link.href}/`)
                      ? "bg-[#F5F7F6] text-[#161D1A] font-semibold dark:bg-[#172641] dark:text-white"
                      : "text-[#7C8781] hover:bg-[#F5F7F6] hover:text-[#161D1A] dark:text-[#A8B6CC] dark:hover:bg-[#172641] dark:hover:text-white"
                  }`}
                >
                  {link.name}
                </Link>
              ))}
            </div>

            <div className="pt-3 border-t border-[#E4E9E7] dark:border-[#263754] flex flex-col gap-2">
              {currentUser ? (
                <Link
                  href="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex w-full items-center justify-center gap-2 rounded-[1.125rem] bg-[#3B82F6] py-3 text-sm font-semibold text-white"
                >
                  <User className="w-4 h-4" />
                  <span>My Account</span>
                </Link>
              ) : (
                <Link
                  href="/auth/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex w-full items-center justify-center gap-2 rounded-[1.125rem] bg-[#3B82F6] py-3 text-sm font-semibold text-white"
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
