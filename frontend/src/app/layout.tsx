import type { Metadata } from "next";
import Script from "next/script";
import { Inter, Inter_Tight, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileBottomNav";
import SiteMain from "@/components/SiteMain";
import { ThemeProvider } from "@/components/ThemeProvider";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-body",
  display: "swap",
});

const interTight = Inter_Tight({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

const themeBootstrap = `(function(){try{var p=localStorage.getItem('examhub-theme');if(p!=='light'&&p!=='dark'&&p!=='system')p='system';var d=p==='dark'||(p==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);var r=document.documentElement;r.dataset.themePreference=p;r.dataset.theme=d?'dark':'light';r.classList.toggle('dark',d);r.style.colorScheme=d?'dark':'light'}catch(e){}})();`;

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
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${interTight.variable} ${ibmPlexMono.variable}`}>
      <Script id="theme-bootstrap" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: themeBootstrap }} />
      <body className="min-h-screen flex flex-col bg-[var(--background)] text-[var(--foreground)] font-body selection:bg-[#3B82F6]/20 selection:text-[#161D1A] dark:selection:text-white antialiased">
        <ThemeProvider>
          <Navbar />
          <SiteMain>{children}</SiteMain>
          <Footer />
          <MobileBottomNav />
        </ThemeProvider>
      </body>
    </html>
  );
}
