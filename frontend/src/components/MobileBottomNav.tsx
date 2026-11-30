"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, CalendarDays, Award, BriefcaseBusiness, User } from "lucide-react";

export default function MobileBottomNav() {
  const pathname = usePathname();

  // Hide on admin routes and auth screens
  const isExcluded = 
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
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E3EAF2] px-2 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))]"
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
              className={`flex min-h-12 min-w-12 flex-col items-center justify-center rounded-xl px-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#245FDB] ${
                isActive ? "text-[#245FDB]" : "text-[#62748C] hover:text-[#152B4B]"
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
