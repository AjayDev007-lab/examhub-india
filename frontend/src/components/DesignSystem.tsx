import React from "react";
import Link from "next/link";
import { ExternalLink, CheckCircle2, AlertCircle, Info, Calendar, Building2 } from "lucide-react";

/**
 * EXAMHUB DESIGN SYSTEM (CALM, HIGH-TRUST, STUDENT-FIRST)
 * Design tokens and unified components based on examhub-redesign mockups.
 */

export interface BadgeProps {
  children: React.ReactNode;
  variant?: "neutral" | "official" | "closing" | "accent" | "info";
  className?: string;
}

export function Badge({ children, variant = "neutral", className = "" }: BadgeProps) {
  const styles = {
    neutral: "bg-slate-100 text-slate-700 border-slate-200",
    official: "bg-emerald-50 text-emerald-800 border-emerald-200",
    closing: "bg-amber-50 text-amber-800 border-amber-200",
    accent: "bg-blue-50 text-blue-700 border-blue-200",
    info: "bg-indigo-50 text-indigo-700 border-indigo-200",
  }[variant];

  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${styles} ${className}`}>
      {variant === "official" && <CheckCircle2 className="w-3 h-3 text-emerald-600" aria-hidden="true" />}
      {variant === "closing" && <Calendar className="w-3 h-3 text-amber-600" aria-hidden="true" />}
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
    <div className={`rounded-xl bg-[#F0F5FB] border border-[#D9E4F2] p-4 text-xs text-[#526983] ${className}`}>
      <div className="flex items-start gap-2.5">
        <Info className="w-4 h-4 text-[#245FDB] shrink-0 mt-0.5" aria-hidden="true" />
        <div className="space-y-1">
          <p className="font-semibold text-[#152B4B]">
            Independent Student Guide Notice
          </p>
          <p className="leading-relaxed">
            Exam Signal IN is an independent guide that catalogs publicly available notifications. We do not conduct examinations, issue official admit cards, or declare results.
            {authorityName && ` Always confirm eligibility, rules, and announcements on the official ${authorityName} portal.`}
          </p>
          {(officialUrl || lastChecked) && (
            <div className="pt-1.5 flex flex-wrap items-center gap-3 font-medium text-[11.5px]">
              {lastChecked && (
                <span className="text-slate-500">
                  Last verified: <strong className="text-slate-700">{lastChecked}</strong>
                </span>
              )}
              {officialUrl && (
                <a
                  href={officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#245FDB] hover:underline font-semibold"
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
    <div className={`flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6 ${className}`}>
      <div>
        {badge && (
          <span className="inline-block text-[11px] font-bold tracking-wider uppercase text-blue-700 bg-blue-50 border border-blue-200/60 px-2.5 py-0.5 rounded-full mb-2">
            {badge}
          </span>
        )}
        <h2 className="text-xl sm:text-2xl font-extrabold text-[#152B4B] tracking-tight">
          {title}
        </h2>
        {subtitle && (
          <p className="text-xs sm:text-sm text-[#62748C] mt-1">
            {subtitle}
          </p>
        )}
      </div>
      {actionHref && actionText && (
        <Link
          href={actionHref}
          className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#245FDB] hover:text-[#1D4ED8] group shrink-0"
        >
          {actionText}
          <span className="transition-transform group-hover:translate-x-0.5" aria-hidden="true">›</span>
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
  officialUrl,
  summary,
  statusText = "Official website link available",
}: OpportunityCardProps) {
  return (
    <div className="bg-white rounded-2xl border border-[#E4EAF2] p-4 sm:p-5 shadow-sm hover:shadow-md hover:border-[#CFD9E7] transition-all flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          {category && <Badge variant="accent">{category}</Badge>}
          {deadline && <Badge variant="closing">{deadline}</Badge>}
        </div>
        <Link href={href} className="group">
          <h3 className="text-base sm:text-lg font-bold text-[#152B4B] group-hover:text-[#245FDB] transition-colors leading-snug">
            {title}
          </h3>
        </Link>
        <div className="flex items-center gap-1.5 text-xs text-[#62748C] mt-1.5 font-medium">
          <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
          <span>{authority}</span>
        </div>
        {summary && (
          <p className="text-xs text-slate-600 mt-2 line-clamp-2 leading-relaxed">
            {summary}
          </p>
        )}
      </div>

      <div className="pt-4 mt-4 border-t border-[#F0F4F8] flex items-center justify-between gap-2 text-xs">
        <span className="inline-flex items-center gap-1.5 text-emerald-700 font-semibold text-[11.5px]">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
          {statusText}
        </span>
        <Link
          href={href}
          className="inline-flex items-center gap-1 font-bold text-[#245FDB] hover:text-[#1D4ED8]"
        >
          View details
          <span aria-hidden="true">›</span>
        </Link>
      </div>
    </div>
  );
}
