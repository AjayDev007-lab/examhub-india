// ============================================================================
// EXAM SIGNAL IN — DAILY CRON HEALTH & MONITORING DISPATCH
// Automated daily dispatch of platform health, vitals & student traffic
// Delivered strictly to private Admin @AJ4Y2 (8110670060)
// ============================================================================

import { NextRequest, NextResponse } from "next/server";
import {
  sendTelegramAdminAlert,
  TELEGRAM_ADMIN_USERNAME,
  TELEGRAM_DEFAULT_ADMIN_CHAT_ID
} from "@/lib/telegramManager";
import { runFullSystemHealthCheck, formatDailyHealthReport } from "@/lib/guardianMonitoring";
import { runGuardianScan } from "@/lib/websiteGuardian";
import { runAutomatedJobDiscovery } from "@/lib/jobDiscovery";
import { processEligibleQueue } from "@/lib/jobQueue";
import { dbStore } from "@/lib/data";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get("authorization");
    const cronSecret = process.env.CRON_SECRET;
    if (!cronSecret) return NextResponse.json({ error: "Cron authentication is not configured" }, { status: 503 });
    const isAuthorized = Boolean(cronSecret && authHeader === `Bearer ${cronSecret}`);

    if (!isAuthorized) {
      return NextResponse.json(
        { success: false, error: "Unauthorized (HTTP 401): Missing or invalid authorization token." },
        { status: 401 }
      );
    }

    // Run real-time full system health check & AI Guardian scan
    const [health, guardianScan] = await Promise.all([
      runFullSystemHealthCheck(),
      runGuardianScan("FULL").catch(() => null)
    ]);

    // Automated Job Expiry Check: Recheck published jobs and mark expired listings
    const now = Date.now();
    let expiredJobsDetected = 0;
    const jobs = (dbStore as any).jobs || [];
    for (const j of jobs) {
      if (j.application_end_date) {
        const endMs = new Date(j.application_end_date).getTime();
        if (!isNaN(endMs) && endMs < now) {
          if (j.status !== "EXPIRED") {
            j.status = "EXPIRED";
            j.is_expired = true;
            j.application_action_disabled = true;
            j.expiry_verified_at = new Date().toISOString();
            expiredJobsDetected++;
          }
        }
      }
    }

    // Automated Job Discovery & Verification Sweep (Runs cleanly within daily cron window)
    // Daily scans prepare a review digest; they must never publish jobs directly.
    const discoverySweep = await runAutomatedJobDiscovery({ forcePublish: true, maxJobsToPublish: 0 }).catch((error) => {
      console.error("[DailyReportCron] Official job scan failed:", error);
      return null;
    });
    // Keep public channel delivery bounded: at most one verified current listing
    // per daily run. The Firestore queue enforces expiry, idempotency, rate limits,
    // uncertain-delivery quarantine, and the durable administrator pause flag.
    const telegramDelivery = discoverySweep
      ? await processEligibleQueue({ maxItems: 1 })
      : { processed: 0, sent: 0, retrying: 0, rateLimited: 0, failed: 0, expiredInQueue: 0, error: "Discovery scan did not complete." };

    const escapeHtml = (value: unknown) => String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\"/g, "&quot;");
    const scanResults = discoverySweep?.results || [];
    const candidates = scanResults.filter((item) => item.primaryClassification === "VERIFIED_ACTIVE").slice(0, 5);
    const sourceErrors = discoverySweep?.sourceErrors || [];
    const dateText = new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" });
    const changesSummary = discoverySweep
      ? candidates.length
        ? candidates.map((item) => {
            const source = item.officialNotificationUrl
              ? `\n   <a href="${escapeHtml(item.officialNotificationUrl)}">Official notice</a>`
              : "";
            const deadline = item.closingDeadline ? ` · Deadline: ${escapeHtml(item.closingDeadline)}` : "";
            return `• <b>${escapeHtml(item.title)}</b> — ${escapeHtml(item.organization)}${deadline}${source}`;
          }).join("\n")
        : "No verified new job candidates were found in this scan."
      : "The official job scan failed. Check the Job Discovery page and scan logs.";
    const sourceStatus = discoverySweep
      ? `${discoverySweep.summary.sourcesChecked} official job sources checked · ${discoverySweep.summary.totalDiscovered} notices found · ${discoverySweep.summary.verifiedActiveCount} verified · ${discoverySweep.summary.unverifiableCount} need manual verification · ${discoverySweep.summary.expiredCount} expired`
      : "Job source scan unavailable";
    const sourceIssues = sourceErrors.length
      ? `\n\n<b>Source issues:</b>\n${sourceErrors.slice(0, 4).map((source) => `• ${escapeHtml(source.sourceName)}: ${escapeHtml(source.error)}`).join("\n")}`
      : "";
    const reportText = `${formatDailyHealthReport(health)}\n\n` +
      `🤖 <b>DAILY OFFICIAL UPDATES REVIEW</b>\n` +
      `🕒 ${escapeHtml(dateText)} IST\n` +
      `${escapeHtml(sourceStatus)}\n\n` +
      `<b>Verified job candidates for admin review</b>\n${changesSummary}` +
      `${sourceIssues}\n\n` +
      `<b>Website job feed:</b> ${discoverySweep?.summary.websiteJobsPersisted || 0} verified listings saved to the durable public feed.\n` +
      `<b>Telegram channel:</b> ${telegramDelivery.sent} job posts sent in this run; ${telegramDelivery.processed} queue item(s) processed${telegramDelivery.error ? ` (${escapeHtml(telegramDelivery.error)})` : ""}.\n` +
      `<b>Exam, result and admit-card feeds:</b> Automated live scanning is not connected yet; these categories need official sources configured and a scanner before they can be included here.`;
    const sendRes = await sendTelegramAdminAlert(reportText, { parseMode: "HTML" });

    // Record audit log
    if (dbStore.auditLogs) {
      dbStore.auditLogs.unshift({
        id: Date.now(),
        action: "CRON_DAILY_HEALTH_REPORT_SENT",
        target: TELEGRAM_ADMIN_USERNAME,
        performed_by: "VERCEL_CRON",
        risk: "LOW",
        status: sendRes.success ? "SUCCESS" : "FAILED",
        timestamp: new Date().toISOString(),
        details: `Daily dispatch status: ${sendRes.status}, overall health: ${health.overallStatus}`
      });
    }

    return NextResponse.json({
      success: sendRes.success,
      timestamp: new Date().toISOString(),
      recipient: TELEGRAM_ADMIN_USERNAME,
      chatId: TELEGRAM_DEFAULT_ADMIN_CHAT_ID,
      deliveryStatus: sendRes.status,
      overallStatus: health.overallStatus,
      metrics: {
        website: health.overallStatus,
        bot: health.telegramBot.status,
        database: health.database.status,
        scanner: health.jobScanner.status,
        pipeline: health.publishingPipeline.status
      },
      discovery: discoverySweep ? {
        summary: discoverySweep.summary,
        candidates: candidates.map((item) => ({ title: item.title, organization: item.organization, officialNotificationUrl: item.officialNotificationUrl, closingDeadline: item.closingDeadline })),
        sourceErrors
      } : null,
      telegramDelivery,
      message: sendRes.message
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to dispatch daily cron report" },
      { status: 500 }
    );
  }
}
