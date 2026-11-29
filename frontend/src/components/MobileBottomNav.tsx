"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Search, Bookmark, User, Compass } from "lucide-react";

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
    { label: "Search", href: "/search", icon: Search },
    { label: "Updates", href: "/updates", icon: Compass },
    { label: "Saved", href: "/student/saved-jobs", icon: Bookmark },
    { label: "Account", href: "/dashboard", icon: User },
  ];

  return (
    <nav 
      aria-label="Mobile Navigation Bar"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E3EAF2] px-2 py-2 safe-area-pb"
    >
      <div className="grid grid-cols-5 items-center justify-items-center max-w-md mx-auto">
        {items.map((item) => {
          const isActive = pathname === item.href || (item.href !== "/" && pathname?.startsWith(item.href));
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              href={item.href}
              className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition-colors ${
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
