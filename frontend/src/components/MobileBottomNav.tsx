"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, CalendarDays, Award, BriefcaseBusiness, User } from "lucide-react";

export default function MobileBottomNav() {
  const pathname = usePathname();

  // Student workspaces use their own sidebar and mobile drawer navigation.
  const isExcluded = 
    pathname?.startsWith("/dashboard") ||
    pathname?.startsWith("/student") ||
    pathname?.startsWith("/admin") || 
    pathname?.startsWith("/institution") ||
    pathname === "/auth/login" || 
    pathname?.startsWith("/auth/") ||
    pathname === "/student/login";

  if (isExcluded) return null;

  const items = [
    { label: "Home", href: "/", icon: Home },
    { label: "Exams", href: "/updates/exams", icon: CalendarDays },
    { label: "Results", href: "/results", icon: Award },
    { label: "Jobs", href: "/jobs", icon: BriefcaseBusiness },
    { label: "Account", href: "/dashboard", icon: User },
  ];

  return (
    <nav 
      aria-label="Mobile Navigation Bar"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-white/80 bg-white/80 px-2 pt-2 shadow-[0_-12px_34px_-24px_rgba(18,39,68,0.6)] backdrop-blur-2xl pb-[calc(0.5rem+env(safe-area-inset-bottom))]"
    >
      <div className="grid grid-cols-5 items-center justify-items-center max-w-md mx-auto">
        {items.map((item) => {
          const isActive = pathname === item.href || (item.href !== "/" && pathname?.startsWith(item.href));
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
                className={`flex min-h-12 min-w-12 flex-col items-center justify-center rounded-2xl px-3 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#245FDB] ${
                isActive ? "bg-[#EAF1FF] text-[#245FDB] shadow-sm" : "text-[#62748C] hover:bg-white/80 hover:text-[#152B4B]"
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? "stroke-[2.2px]" : "stroke-[1.7px]"}`} />
              <span className={`text-[10px] mt-1 font-semibold ${isActive ? "text-[#245FDB]" : "text-[#62748C]"}`}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
