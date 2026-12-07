"use client";

import React, { useState } from "react";
import {
  Calendar, Users, Bookmark, Building2, Clock, ArrowUpRight, ExternalLink
} from "lucide-react";
import { DetectedUpdate } from "@/lib/dailyUpdatesData";
import { fetchApi } from "@/lib/api";
import { VerificationBadge } from "@/components/DesignSystem";

interface StudentUpdateCardProps {
  update: DetectedUpdate;
}

export default function StudentUpdateCard({ update }: StudentUpdateCardProps) {
  const [saved, setSaved] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportDetails, setReportDetails] = useState("");
  const [reportIssue, setReportIssue] = useState("INCORRECT_DETAILS");
  const [reportMessage, setReportMessage] = useState("");
  const [reporting, setReporting] = useState(false);

  async function submitReport(event: React.FormEvent) {
    event.preventDefault();
    setReporting(true);
    setReportMessage("");
    try {
      const response = await fetchApi(`/api/updates/${update.id}/reports`, {
        method: "POST",
        body: JSON.stringify({ issue_type: reportIssue, details: reportDetails }),
      });
      setReportMessage(response.message || "Thanks. Our team will review this report.");
      setReportDetails("");
      setReportOpen(false);
    } catch (error: any) {
      setReportMessage(error.message || "Could not submit the report. Please try again.");
    } finally {
      setReporting(false);
    }
  }

  const toggleSave = () => {
    setSaved(!saved);
  };

  const isVerified = update.verification_badge === "OFFICIALLY_VERIFIED" || update.is_officially_verified;

  return (
    <div className="bg-white dark:bg-[#111D38] rounded-[1.125rem] border border-[#E4E9E7] dark:border-[#263754] p-5 shadow-[0_1px_2px_rgba(22,29,26,0.05),0_1px_1px_rgba(22,29,26,0.03)] transition-colors hover:border-[#161D1A]/20 space-y-4 flex flex-col justify-between">
      <div className="space-y-3">
        {/* Top Badges & Save Action */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <VerificationBadge
              verified={isVerified}
              label={
                update.verification_badge === "OFFICIALLY_VERIFIED"
                  ? "Verified"
                  : update.verification_badge === "THIRD_PARTY"
                    ? "Employer Direct"
                    : "Needs checking"
              }
            />

            {update.is_closing_soon && (
              <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#F4C542]/20 text-[#161D1A] dark:bg-amber-950/60 dark:text-amber-200">
                Closing soon
              </span>
            )}
            {update.is_source_stale && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-800 dark:bg-amber-950/50 dark:text-amber-200" role="status">
                Source check overdue
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={toggleSave}
            className={`p-2 rounded-xl transition-colors ${
              saved
                ? "bg-blue-50 dark:bg-blue-950 text-[#3B82F6]"
                : "text-[#7C8781] hover:text-[#161D1A] hover:bg-[#F5F7F6] dark:text-[#A8B6CC] dark:hover:bg-[#172641]"
            }`}
            title={saved ? "Saved" : "Save Update"}
            aria-label={saved ? "Saved" : "Save Update"}
          >
            <Bookmark className={`w-4 h-4 ${saved ? "fill-current" : ""}`} />
          </button>
        </div>

        {/* Title & Organization */}
        <div>
          <h3 className="font-display text-base font-semibold text-[#161D1A] dark:text-white leading-snug">
            {update.title}
          </h3>
          <div className="flex items-center gap-2 text-xs font-medium text-[#7C8781] dark:text-[#A8B6CC] mt-1">
            <Building2 className="w-3.5 h-3.5 shrink-0" />
            <span>{update.organization}</span>
            <span>·</span>
            <span>{update.state}</span>
          </div>
        </div>

        {/* Description */}
        <p className="text-xs text-[#7C8781] dark:text-[#A8B6CC] leading-relaxed">
          {update.description}
        </p>

        {/* Key Attributes Raised Well */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-3.5 bg-[#F5F7F6] dark:bg-[#172641] rounded-xl text-xs">
          {update.vacancies_count ? (
            <div className="flex items-center gap-2 text-[#161D1A] dark:text-slate-200">
              <Users className="w-3.5 h-3.5 text-[#7C8781] shrink-0" />
              <span>Vacancies: <strong>{update.vacancies_count.toLocaleString("en-IN")}</strong></span>
            </div>
          ) : null}

          {update.important_dates?.exam_date && (
            <div className="flex items-center gap-2 text-[#161D1A] dark:text-slate-200">
              <Calendar className="w-3.5 h-3.5 text-[#7C8781] shrink-0" />
              <span>Exam Date: <strong className="font-mono">{update.important_dates.exam_date}</strong></span>
            </div>
          )}

          {update.important_dates?.application_end && (
            <div className="flex items-center gap-2 text-[#161D1A] dark:text-slate-200">
              <Clock className="w-3.5 h-3.5 text-[#7C8781] shrink-0" />
              <span>Last Date: <strong className="font-mono">{update.important_dates.application_end}</strong></span>
            </div>
          )}

          {update.important_dates?.result_date && (
            <div className="flex items-center gap-2 text-[#161D1A] dark:text-slate-200">
              <Clock className="w-3.5 h-3.5 text-[#7C8781] shrink-0" />
              <span>Result Date: <strong className="font-mono">{update.important_dates.result_date}</strong></span>
            </div>
          )}

          {update.qualification && (
            <div className="flex items-center gap-2 text-[#161D1A] dark:text-slate-200 sm:col-span-2">
              <span>Eligibility: <strong>{update.qualification}</strong></span>
            </div>
          )}
        </div>
      </div>

      {/* Action Links */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pt-3 border-t border-[#E4E9E7] dark:border-[#263754] gap-3">
        <div className="text-[11px] text-[#7C8781] dark:text-[#A8B6CC]">
          <div>Published: <span className="font-mono">{new Date(update.detection_date).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" })}</span></div>
          {update.last_checked_at && <div>Checked: <span className="font-mono">{new Date(update.last_checked_at).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" })}</span></div>}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(update.official_notification_url || update.source_url) && (
            <a
              href={update.official_notification_url || update.source_url}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-9 px-3 py-1.5 bg-[#F5F7F6] dark:bg-[#172641] hover:bg-[#EDF0EF] text-[#161D1A] dark:text-slate-200 border border-[#E4E9E7] dark:border-[#263754] rounded-xl text-xs font-medium transition-colors flex items-center gap-1"
            >
              <span>{update.is_officially_verified ? "Official source" : "View source"}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
          {update.application_url && (
            <a
              href={update.application_url}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-1.5 bg-[#3B82F6] hover:bg-blue-600 text-white rounded-xl text-xs font-semibold transition-colors flex items-center gap-1"
            >
              <span>Apply Online</span>
              <ArrowUpRight className="w-3 h-3" />
            </a>
          )}
          <button
            type="button"
            onClick={() => setReportOpen((open) => !open)}
            aria-expanded={reportOpen}
            className="min-h-9 inline-flex items-center rounded-xl px-2 text-xs font-medium text-[#7C8781] underline decoration-[#E4E9E7] underline-offset-2 hover:text-[#3B82F6] dark:text-[#A8B6CC]"
          >
            Report incorrect info
          </button>
        </div>
      </div>

      {reportMessage && <p role="status" className="rounded-lg bg-[#F5F7F6] px-3 py-2 text-xs text-[#161D1A] dark:bg-[#172641] dark:text-slate-200">{reportMessage}</p>}
      {reportOpen && (
        <form onSubmit={submitReport} className="space-y-3 rounded-xl border border-[#E4E9E7] bg-[#F5F7F6] p-3.5 dark:border-[#263754] dark:bg-[#172641]">
          <label className="block text-xs font-medium text-[#161D1A] dark:text-slate-200">
            What is wrong?
            <select value={reportIssue} onChange={(event) => setReportIssue(event.target.value)} className="mt-1 min-h-10 w-full rounded-lg border border-[#E4E9E7] bg-white px-3 text-[#161D1A] focus:outline-none dark:border-[#263754] dark:bg-[#111D38] dark:text-white">
              <option value="INCORRECT_DETAILS">Incorrect details</option>
              <option value="INCORRECT_DATE">Incorrect date</option>
              <option value="BROKEN_SOURCE">Source link is broken</option>
              <option value="OTHER">Other</option>
            </select>
          </label>
          <label className="block text-xs font-medium text-[#161D1A] dark:text-slate-200">
            Add details
            <textarea required minLength={5} maxLength={2000} value={reportDetails} onChange={(event) => setReportDetails(event.target.value)} className="mt-1 min-h-20 w-full rounded-lg border border-[#E4E9E7] bg-white p-3 text-[#161D1A] focus:outline-none dark:border-[#263754] dark:bg-[#111D38] dark:text-white" placeholder="Tell us which information needs checking." />
          </label>
          <button disabled={reporting} className="min-h-9 rounded-lg bg-[#3B82F6] px-4 text-xs font-semibold text-white hover:bg-blue-600 disabled:opacity-60">{reporting ? "Sending…" : "Send report"}</button>
        </form>
      )}
    </div>
  );
}
