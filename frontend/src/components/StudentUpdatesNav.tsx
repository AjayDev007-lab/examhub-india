"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Radio, Briefcase, GraduationCap, Award, BookOpen,
  FileCheck2, Layers, Sparkles
} from "lucide-react";

export default function StudentUpdatesNav() {
  const pathname = usePathname();

  const tabs = [
    { label: "Highlights", href: "/updates", icon: Sparkles },
    { label: "All Latest", href: "/updates/latest", icon: Radio },
    { label: "Jobs", href: "/updates/jobs", icon: Briefcase },
    { label: "Examinations", href: "/updates/exams", icon: GraduationCap },
    { label: "Exam Results", href: "/updates/results", icon: Award },
    { label: "School Results", href: "/updates/school-results", icon: BookOpen },
    { label: "Admit Cards", href: "/updates/admit-cards", icon: FileCheck2 },
    { label: "Scholarships", href: "/updates/scholarships", icon: Layers },
    { label: "Admissions", href: "/updates/admissions", icon: GraduationCap },
  ];

  return (
    <div className="bg-white/95 dark:bg-[#111D38]/95 border-y border-[#E4E9E7] dark:border-[#263754] sticky top-[68px] z-20 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-2.5 text-xs font-medium">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = pathname === tab.href;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full whitespace-nowrap transition-colors ${
                  isActive
                    ? "bg-[#3B82F6] text-white font-semibold"
                    : "text-[#7C8781] dark:text-[#A8B6CC] hover:bg-[#F5F7F6] dark:hover:bg-[#172641] hover:text-[#161D1A] dark:hover:text-white"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
