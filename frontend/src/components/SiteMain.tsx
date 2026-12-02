"use client";

import { ReactNode } from "react";
import { usePathname } from "next/navigation";

export default function SiteMain({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isStudentWorkspace = pathname?.startsWith("/dashboard") || pathname?.startsWith("/student");
  return (
    <main className={`flex-1 ${isStudentWorkspace ? "pb-0" : "pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0"}`}>
      {children}
    </main>
  );
}
