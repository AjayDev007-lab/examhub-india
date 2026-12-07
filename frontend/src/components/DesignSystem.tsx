import React from "react";
import Link from "next/link";
import { ExternalLink, CheckCircle2, Info, Calendar, Building2 } from "lucide-react";

/**
 * EXAMHUB INDIA / EXAM SIGNAL IN — SOFT PASTEL STUDIO DESIGN SYSTEM
 * Calm high-trust palette (#EDF0EF base, #FFFFFF surface, #F5F7F6 raised,
 * #E4E9E7 line, #161D1A ink, #7C8781 muted, #3B82F6 accent, #F4C542 highlight).
 */

export function VerificationBadge({
  verified = true,
  label,
  className = "",
}: {
  verified?: boolean;
  label?: string;
  className?: string;
}) {
  const text = label || (verified ? "Verified" : "Needs checking");

  if (verified) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full bg-green-50 dark:bg-emerald-950/60 px-2.5 py-0.5 text-[11px] font-medium text-green-700 dark:text-emerald-300 border border-green-200/70 dark:border-emerald-800/70 ${className}`}
      >
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="h-3.5 w-3.5 shrink-0">
          <path d="M12 1.8 3.6 5v6.1c0 5.1 3.5 9.4 8.4 11.1 4.9-1.7 8.4-6 8.4-11.1V5L12 1.8Z" fill="currentColor" fillOpacity="0.15" />
          <path d="M12 1.8 3.6 5v6.1c0 5.1 3.5 9.4 8.4 11.1 4.9-1.7 8.4-6 8.4-11.1V5L12 1.8Zm0 1.9 6.6 2.5v4.9c0 4.1-2.7 7.6-6.6 9.1-3.9-1.5-6.6-5-6.6-9.1V6.2L12 3.7Z" fill="currentColor" />
          <path d="M10.7 15.3 7.4 12l1.4-1.4 1.9 1.9 4.5-4.5 1.4 1.4-5.9 5.9Z" fill="currentColor" />
        </svg>
        <span>{text}</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full bg-[#F4C542]/20 dark:bg-amber-950/50 px-2.5 py-0.5 text-[11px] font-medium text-[#161D1A] dark:text-amber-200 border border-[#F4C542]/50 dark:border-amber-700/60 ${className}`}
    >
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400">
        <path d="M12 1.8 3.6 5v6.1c0 5.1 3.5 9.4 8.4 11.1 4.9-1.7 8.4-6 8.4-11.1V5L12 1.8Z" fill="currentColor" fillOpacity="0.15" />
        <path d="M12 1.8 3.6 5v6.1c0 5.1 3.5 9.4 8.4 11.1 4.9-1.7 8.4-6 8.4-11.1V5L12 1.8Zm0 1.9 6.6 2.5v4.9c0 4.1-2.7 7.6-6.6 9.1-3.9-1.5-6.6-5-6.6-9.1V6.2L12 3.7Z" stroke="currentColor" strokeWidth="1.2" strokeDasharray="2.2 1.6" strokeLinejoin="round" />
        <path d="M12 8.1c-1.5 0-2.6 1-2.6 2.4h1.7c0-.6.4-.9.9-.9s.9.3.9.8c0 .4-.2.6-.7 1-.6.4-.9.8-.9 1.6v.4h1.7v-.3c0-.5.2-.7.7-1.1.6-.4 1-.9 1-1.7 0-1.3-1.1-2.2-2.7-2.2Zm-.1 6.2a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z" fill="currentColor" />
      </svg>
      <span>{text}</span>
    </span>
  );
}

export interface BadgeProps {
  children: React.ReactNode;
  variant?: "neutral" | "official" | "closing" | "accent" | "info";
  className?: string;
}

export function Badge({ children, variant = "neutral", className = "" }: BadgeProps) {
  const styles = {
    neutral: "bg-[#F5F7F6] text-[#161D1A] border-[#E4E9E7] dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700",
    official: "bg-green-50 text-green-700 border-green-200/70 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800",
    closing: "bg-[#F4C542]/20 text-[#161D1A] border-[#F4C542]/50 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-800",
    accent: "bg-blue-50 text-[#3B82F6] border-blue-200/70 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800",
    info: "bg-[#F5F7F6] text-[#7C8781] border-[#E4E9E7] dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
  }[variant];

  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${styles} ${className}`}>
      {variant === "official" && <CheckCircle2 className="w-3 h-3 text-green-600 dark:text-emerald-400" aria-hidden="true" />}
      {variant === "closing" && <Calendar className="w-3 h-3 text-amber-600 dark:text-amber-400" aria-hidden="true" />}
      {children}
    </span>
  );
}

export interface OfficialSourceNoticeProps {
  authorityName?: string;
  officialUrl?: string;
  lastChecked?: string;
  className?: string;
}

export function OfficialSourceNotice({
  authorityName,
  officialUrl,
  lastChecked,
  className = "",
}: OfficialSourceNoticeProps) {
  return (
    <div className={`rounded-[1.125rem] border border-[#E4E9E7] bg-white p-5 text-xs text-[#7C8781] shadow-[0_1px_2px_rgba(22,29,26,0.05),0_1px_1px_rgba(22,29,26,0.03)] dark:border-[#263754] dark:bg-[#111D38] dark:text-[#A8B6CC] ${className}`}>
      <div className="flex items-start gap-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#F5F7F6] text-[#161D1A] dark:bg-[#172641] dark:text-blue-300">
          <Info className="w-4 h-4" aria-hidden="true" />
        </span>
        <div className="space-y-1">
          <p className="font-display text-sm font-semibold text-[#161D1A] dark:text-white">
            Independent Student Guide Notice
          </p>
          <p className="leading-relaxed">
            ExamHub India (Exam Signal IN) is an independent portal. We link to official sources and do not host official documents or collect examination fees.
            {authorityName && ` Always confirm details directly on the official ${authorityName} website.`}
          </p>
          {(officialUrl || lastChecked) && (
            <div className="pt-1.5 flex flex-wrap items-center gap-3 font-medium text-[11.5px]">
              {lastChecked && (
                <span>
                  Last verified: <strong className="font-mono text-[#161D1A] dark:text-white">{lastChecked}</strong>
                </span>
              )}
              {officialUrl && (
                <a
                  href={officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#3B82F6] hover:underline font-semibold"
                >
                  Visit official website <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export interface SectionHeadingProps {
  badge?: string;
  title: string;
  subtitle?: string;
  actionHref?: string;
  actionText?: string;
  className?: string;
}

export function SectionHeading({
  badge,
  title,
  subtitle,
  actionHref,
  actionText,
  className = "",
}: SectionHeadingProps) {
  return (
    <div className={`mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end ${className}`}>
      <div>
        {badge && (
          <span className="mb-1.5 inline-block rounded-full border border-[#E4E9E7] bg-[#F5F7F6] px-2.5 py-0.5 text-[11px] font-medium text-[#7C8781] dark:border-[#263754] dark:bg-[#172641] dark:text-[#A8B6CC]">
            {badge}
          </span>
        )}
        <h2 className="font-display text-lg sm:text-xl font-semibold tracking-tight text-[#161D1A] dark:text-white">
          {title}
        </h2>
        {subtitle && (
          <p className="text-xs text-[#7C8781] dark:text-[#A8B6CC] mt-0.5">
            {subtitle}
          </p>
        )}
      </div>
      {actionHref && actionText && (
        <Link
          href={actionHref}
          className="inline-flex items-center gap-1 text-sm font-medium text-[#3B82F6] hover:text-[#161D1A] dark:hover:text-white transition-colors shrink-0"
        >
          {actionText}
          <span aria-hidden="true">→</span>
        </Link>
      )}
    </div>
  );
}

export interface OpportunityCardProps {
  title: string;
  authority: string;
  deadline?: string;
  category?: string;
  href: string;
  officialUrl?: string;
  summary?: string;
  statusText?: string;
}

export function OpportunityCard({
  title,
  authority,
  deadline,
  category,
  href,
  summary,
  statusText = "Official website link available",
}: OpportunityCardProps) {
  return (
    <div className="flex flex-col justify-between rounded-[1.125rem] border border-[#E4E9E7] bg-white p-5 shadow-[0_1px_2px_rgba(22,29,26,0.05),0_1px_1px_rgba(22,29,26,0.03)] transition-colors hover:border-[#161D1A]/20 dark:border-[#263754] dark:bg-[#111D38]">
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          {category && <Badge variant="accent">{category}</Badge>}
          {deadline && <Badge variant="closing">{deadline}</Badge>}
        </div>
        <Link href={href} className="group">
          <h3 className="font-display text-base font-semibold text-[#161D1A] group-hover:text-[#3B82F6] dark:text-white transition-colors leading-snug">
            {title}
          </h3>
        </Link>
        <div className="flex items-center gap-1.5 text-xs text-[#7C8781] dark:text-[#A8B6CC] mt-1 font-medium">
          <Building2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{authority}</span>
        </div>
        {summary && (
          <p className="text-xs text-[#7C8781] dark:text-[#A8B6CC] mt-2 line-clamp-2 leading-relaxed">
            {summary}
          </p>
        )}
      </div>

      <div className="pt-4 mt-4 border-t border-[#E4E9E7] dark:border-[#263754] flex items-center justify-between gap-2 text-xs">
        <span className="inline-flex items-center gap-1.5 text-green-600 dark:text-emerald-400 font-medium text-[11px]">
          <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
          {statusText}
        </span>
        <Link
          href={href}
          className="inline-flex items-center gap-1 font-medium text-[#3B82F6] hover:text-[#161D1A] dark:hover:text-white"
        >
          View details
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </div>
  );
}
