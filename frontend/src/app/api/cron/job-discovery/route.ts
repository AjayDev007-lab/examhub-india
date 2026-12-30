// ============================================================================
// EXAMHUB INDIA — AUTOMATED REAL-TIME OFFICIAL JOB DISCOVERY CRON ROUTE
// Executes scheduled live discovery sweep from monitored official recruitment portals
// Enforces strict authentication (HTTP 401 on unauthorized), concurrency lock,
// 5-Pillar verification, quarantine holding, and durable Firestore execution logging.
// Schedule: Daily at 02:00 UTC (07:30 IST) — strictly within Vercel Hobby limits
// ============================================================================

import { NextRequest, NextResponse } from "next/server";
import { sendTelegramAdminAlert } from "@/lib/telegramManager";
import { runAutomatedJobDiscovery } from "@/lib/jobDiscovery";
import { getFirestoreAdminDb } from "@/lib/firebaseAdmin";

export const dynamic = "force-dynamic";
export const maxDuration = 60; // 60s execution window for Next.js route

const DISCOVERY_LOCK_DOC = "job_discovery_lock";
const LOCK_TIMEOUT_MS = 5 * 60 * 1000; // 5 minutes max lock duration

export async function GET(req: NextRequest) {
  const startTime = Date.now();
  const runId = `CRON-DISC-${Date.now()}`;
  const db = getFirestoreAdminDb();
  let ownsLock = false;

  try {
    // 1. Strict Server-Side Authentication Guard (Rejects unauthorized with HTTP 401)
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

    if (!db) return NextResponse.json({ error: "Firestore Admin is not configured; discovery cannot be durably locked or logged" }, { status: 503 });

    // 2. Transactional concurrency lock across serverless instances.
    {
      try {
        const lockRef = db.collection("system_locks").doc(DISCOVERY_LOCK_DOC);
        ownsLock = await db.runTransaction(async (transaction) => {
          const snapshot = await transaction.get(lockRef);
          const lockedUntil = Date.parse(snapshot.data()?.lockedUntil || "") || 0;
          if (snapshot.exists && lockedUntil > Date.now()) return false;
          transaction.set(lockRef, { lockedBy: runId, lockedAt: new Date().toISOString(), lockedUntil: new Date(Date.now() + LOCK_TIMEOUT_MS).toISOString() });
          return true;
        });
        if (!ownsLock) return NextResponse.json({ success: true, skipped: true, reason: "Discovery scan currently in progress by another worker." });
      } catch (lockErr: any) {
        return NextResponse.json({ error: "Unable to acquire durable discovery lock" }, { status: 503 });
      }
    }

    // 3. Execute Dynamic Official Source Discovery & 5-Pillar Verification Sweep
    const discoveryResult = await runAutomatedJobDiscovery({
      maxJobsToPublish: 0
    });

    const executionDuration = Date.now() - startTime;

    // 4. Record Reconciled Run Telemetry into Firestore 'discovery_execution_logs'
    if (db) {
      try {
        await db.collection("discovery_execution_logs").doc(runId).set({
          runId,
          actualExecutionTime: new Date().toISOString(),
          executionDurationMs: executionDuration,
          summary: discoveryResult.summary,
          sourcesChecked: discoveryResult.summary.sourcesChecked,
          totalDiscovered: discoveryResult.summary.totalDiscovered,
          expiredCount: discoveryResult.summary.expiredCount,
          unverifiableCount: discoveryResult.summary.unverifiableCount,
          verifiedActiveCount: discoveryResult.summary.verifiedActiveCount,
          publishedCount: discoveryResult.summary.publishedCount,
          blockedCount: discoveryResult.summary.blockedCount,
          duplicateCount: discoveryResult.summary.duplicateCount,
          newNotificationsFound: discoveryResult.summary.newNotificationsFound,
          existingNotificationsUpdated: discoveryResult.summary.existingNotificationsUpdated,
          quarantinedCount: discoveryResult.summary.quarantinedCount,
          historicalArchiveCount: discoveryResult.summary.historicalArchiveCount,
          sourceErrors: discoveryResult.sourceErrors,
          sourceTelemetry: discoveryResult.sourceTelemetry.map(s => ({
            id: s.id,
            name: s.name,
            status: s.status,
            httpStatus: s.httpStatus,
            jobsDiscovered: s.jobsDiscovered,
            accessError: s.accessError,
            lastScannedAt: s.lastScannedAt
          })),
          status: "SUCCESS"
        });

      } catch (logErr: any) {
        console.warn("[JobDiscoveryCron] Warning: Unable to persist discovery run telemetry:", logErr.message);
      }
    }

    const errors = discoveryResult.sourceErrors;
    if (errors.length || discoveryResult.summary.adminNotificationsFailed) {
      await sendTelegramAdminAlert([
        "ExamHub discovery needs attention",
        "Sources with errors: " + errors.map(e => e.sourceName).join(", "),
        "Failed review alerts: " + discoveryResult.summary.adminNotificationsFailed,
        "https://examhub-india.vercel.app/admin/job-review",
        "https://examhub-india.vercel.app/admin/auto-publishing"
      ].join("\n"), { parseMode: "NONE" }).catch(() => null);
    }

    return NextResponse.json({
      success: true,
      runId,
      actualExecutionTime: new Date().toISOString(),
      executionDurationMs: executionDuration,
      summary: discoveryResult.summary,
      sourceErrors: discoveryResult.sourceErrors,
      results: discoveryResult.results,
      sources: discoveryResult.sourceTelemetry.map(s => ({
        id: s.id,
        name: s.name,
        category: s.category,
        portal: s.officialPortal,
        status: s.status,
        httpStatus: s.httpStatus,
        jobsDiscovered: s.jobsDiscovered,
        accessError: s.accessError,
        lastScanned: s.lastScannedAt
      }))
    });
  } catch (err: any) {
    if (ownsLock) await sendTelegramAdminAlert("ExamHub discovery failed. Check https://examhub-india.vercel.app/admin/auto-publishing", { parseMode: "NONE" }).catch(() => null);
    return NextResponse.json(
      {
        success: false,
        runId,
        error: err.message || "Automated job discovery cron sweep failed"
      },
      { status: 500 }
    );
  } finally {
    if (db && ownsLock) {
      const lockRef = db.collection("system_locks").doc(DISCOVERY_LOCK_DOC);
      await db.runTransaction(async tx => {
        const lock = await tx.get(lockRef);
        if (lock.data()?.lockedBy === runId) tx.delete(lockRef);
      }).catch(() => null);
    }
  }
}
