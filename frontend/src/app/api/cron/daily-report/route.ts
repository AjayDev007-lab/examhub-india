// ============================================================================
// EXAMHUB INDIA — DAILY CRON HEALTH & MONITORING DISPATCH
// Automated daily dispatch of platform health, vitals & student traffic
// Delivered strictly to private Admin @AJ4Y2 (8110670060)
// ============================================================================

import { NextRequest, NextResponse } from "next/server";
import {
  sendTelegramAdminAlert,
  TELEGRAM_ADMIN_USERNAME,
  TELEGRAM_DEFAULT_ADMIN_CHAT_ID
} from "@/lib/telegramManager";
import { runFullSystemHealthCheck } from "@/lib/guardianMonitoring";
import { runGuardianScan } from "@/lib/websiteGuardian";
import { dbStore } from "@/lib/data";
import { runPlatformGuardian } from "@/lib/platformGuardian";
import { retryApprovedJobDeliveries } from "@/lib/jobQueue";
import { countPendingResultReviews } from "@/lib/telegramResultFeed";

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
    const [health, guardianScan, platformReport, pendingResults, approvedRetries] = await Promise.all([
      runFullSystemHealthCheck(),
      runGuardianScan("FULL").catch(() => null),
      runPlatformGuardian().catch(() => null),
      countPendingResultReviews().catch(() => null),
      retryApprovedJobDeliveries(2).catch(() => null)
    ]);

    const checks = platformReport?.checks || [];
    const counter = (area: string) => checks.find(c => c.area === area)?.detail ?? "unknown";
    const problems = checks.filter(c => c.state !== "OK").map(c => c.area);
    const reportText = [
      "ExamHub daily report · " + (platformReport?.state || "UNAVAILABLE"),
      counter("Review learning"),
      ...checks.filter(c => c.area === "Repeated problems").map(c => c.detail),
      "Jobs awaiting approval: " + counter("Jobs awaiting approval") + " · Queued: " + counter("Queued jobs"),
      "https://examhub-india.vercel.app/admin/job-review",
      "Results awaiting review: " + (pendingResults ?? "unknown") + " · Check delivery: " + counter("Result deliveries needing review"),
      "https://examhub-india.vercel.app/admin/telegram-channels",
      "Approved retries sent: " + (approvedRetries ? approvedRetries.sent + "/" + approvedRetries.processed : "unknown"),
      "https://examhub-india.vercel.app/admin/auto-publishing",
      problems.length ? "Check: " + problems.join(", ") : platformReport ? "Checks passed" : "Checks unavailable",
      "https://examhub-india.vercel.app/admin/platform-guardian"
    ].join("\n");
    const sendRes = await sendTelegramAdminAlert(reportText, { parseMode: "NONE" });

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
      platformGuardianStatus: platformReport?.state || "UNAVAILABLE",
      pendingResultReviews: pendingResults,
      approvedJobRetries: approvedRetries,
      metrics: {
        website: health.overallStatus,
        bot: health.telegramBot.status,
        database: health.database.status,
        scanner: health.jobScanner.status,
        pipeline: health.publishingPipeline.status
      },
      message: sendRes.message
    }, { status: sendRes.success ? 200 : 502 });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to dispatch daily cron report" },
      { status: 500 }
    );
  }
}
