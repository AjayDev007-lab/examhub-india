import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileBottomNav";

export const metadata: Metadata = {
  applicationName: "Exam Signal IN",
  title: "Exam Signal IN | A Clear Guide to Exams, Results, Jobs & Study Help",
  description: "A calm, student-first independent guide helping you find examination dates, official results, job notifications, scholarships, and study materials across India.",
  keywords: "India exam results, exam schedule, job notifications, UPSC, SSC, NEET, JEE, scholarships, syllabus, student guide",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-[#F8FAFD] text-[#152B4B] selection:bg-[#245FDB] selection:text-white antialiased">
        <Navbar />
        <main className="flex-1 pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0">{children}</main>
        <Footer />
        <MobileBottomNav />
      </body>
    </html>
  );
}
