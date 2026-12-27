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
import { runFullSystemHealthCheck, formatDailyHealthReport } from "@/lib/guardianMonitoring";
import { runGuardianScan } from "@/lib/websiteGuardian";
import { dbStore } from "@/lib/data";
import { runPlatformGuardian } from "@/lib/platformGuardian";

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
    const [health, guardianScan, platformReport] = await Promise.all([
      runFullSystemHealthCheck(),
      runGuardianScan("FULL").catch(() => null),
      runPlatformGuardian().catch(() => null)
    ]);

    const reportText = formatDailyHealthReport(health) + (platformReport
      ? `\n\n<b>Platform Guardian</b> · ${platformReport.state}\n${platformReport.checks.filter(c => c.state !== "OK").map(c => `• ${c.area}: ${c.state}`).join("\n") || "All configured checks passed."}`
      : "\n\n<b>Platform Guardian</b> · Report unavailable; check Firestore and runtime logs.");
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
      platformGuardianStatus: platformReport?.state || "UNAVAILABLE",
      metrics: {
        website: health.overallStatus,
        bot: health.telegramBot.status,
        database: health.database.status,
        scanner: health.jobScanner.status,
        pipeline: health.publishingPipeline.status
      },
      message: sendRes.message
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to dispatch daily cron report" },
      { status: 500 }
    );
  }
}
