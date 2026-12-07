"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, CalendarDays, Award, BriefcaseBusiness, User } from "lucide-react";

export default function MobileBottomNav() {
  const pathname = usePathname();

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
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-[#E4E9E7] bg-white/95 px-2 pt-2 shadow-[0_-6px_24px_-16px_rgba(22,29,26,0.2)] backdrop-blur-xl pb-[calc(0.5rem+env(safe-area-inset-bottom))] dark:border-[#263754] dark:bg-[#0D1730]/95"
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
              className={`flex min-h-12 min-w-12 flex-col items-center justify-center rounded-xl px-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] ${
                isActive
                  ? "bg-blue-50 text-[#3B82F6] dark:bg-blue-950/60 dark:text-blue-300"
                  : "text-[#7C8781] hover:bg-[#F5F7F6] hover:text-[#161D1A] dark:text-[#A8B6CC] dark:hover:bg-[#172641] dark:hover:text-white"
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? "stroke-[2.2px]" : "stroke-[1.7px]"}`} />
              <span className={`text-[10px] mt-1 font-medium ${isActive ? "text-[#3B82F6] dark:text-blue-300" : "text-[#7C8781] dark:text-[#A8B6CC]"}`}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
