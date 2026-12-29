// ============================================================================
// EXAMHUB INDIA — TELEGRAM LIVE SYSTEM DIAGNOSTICS API
// Production-grade real-time verification of Bot, Webhook, Approvals, & Channel
// ============================================================================

import { NextRequest, NextResponse } from "next/server";
import {
  getTelegramConfig,
  getSanitizedTelegramBotToken,
  getTelegramWebhookInfo,
  TELEGRAM_BOT_USERNAME,
  TELEGRAM_BOT_ID,
  TELEGRAM_ADMIN_USERNAME,
  TELEGRAM_DEFAULT_ADMIN_CHAT_ID,
  TELEGRAM_PUBLIC_CHANNEL_ID
} from "@/lib/telegramManager";
import { getAllApprovals, getPendingApprovals } from "@/lib/approvalManager";
import { getFirestoreAdminDb } from "@/lib/firebaseAdmin";
import { normalizeTelegramChannel } from "@/lib/telegramChannels";

async function getChannelDeliverySummary(destination: string) {
  const db = getFirestoreAdminDb();
  const channel = normalizeTelegramChannel(destination);
  if (!db || !channel) return null;
  try {
    const snapshot = await db.collection("telegram_publishing_queue").where("channel", "==", channel).get();
    const items = snapshot.docs.map(doc => doc.data());
    const sent = items.filter(item => item.status === "SENT");
    const pending = items.filter(item => ["PENDING", "RETRYING", "RATE_LIMITED", "DISPATCHING"].includes(item.status));
    const latest = sent.filter(item => item.completedAt).sort((a, b) => String(b.completedAt).localeCompare(String(a.completedAt)))[0];
    return {
      publishedJobsCount: sent.length,
      pendingJobsCount: pending.length,
      failedJobsCount: items.filter(item => item.status === "FAILED").length,
      lastTelegramMessageId: latest?.telegramMessageId ?? null,
      lastPublishingAttempt: latest?.completedAt ?? null
    };
  } catch { return null; }
}
import { requireAdminSession } from "@/lib/backendProxy";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const unauthorized = await requireAdminSession(request);
  if (unauthorized) return unauthorized;
  const token = getSanitizedTelegramBotToken();
  const config = getTelegramConfig();

  // 1. Live Bot test (getMe)
  let botTestResult = "FAIL";
  let botDetails: any = null;
  if (token) {
    try {
      const res = await fetch(`https://api.telegram.org/bot${token}/getMe`, { cache: "no-store" });
      const data = await res.json();
      if (data.ok) {
        botTestResult = "PASS";
        botDetails = data.result;
      }
    } catch (_) {
      botTestResult = "FAIL";
    }
  }

  // 2. Live Webhook status (getWebhookInfo)
  const webhookInfo = await getTelegramWebhookInfo();

  // 3. Channel admin permission test
  let channelAdminStatus = "FAIL";
  if (token) {
    try {
      const res = await fetch(`https://api.telegram.org/bot${token}/getChatMember?chat_id=${TELEGRAM_PUBLIC_CHANNEL_ID}&user_id=${TELEGRAM_BOT_ID}`, {
        cache: "no-store"
      });
      const data = await res.json();
      if (data.ok && (data.result?.status === "administrator" || data.result?.status === "creator")) {
        channelAdminStatus = "PASS";
      }
    } catch (_) {
      channelAdminStatus = "FAIL";
    }
  }

  // 4. Approvals and Jobs metrics
  const allApprovals = getAllApprovals();
  const pendingApprovals = getPendingApprovals();
  const approvedList = allApprovals.filter(a => a.status === "APPROVED" || a.status === "EXECUTED");
  const rejectedList = allApprovals.filter(a => a.status === "REJECTED");
  const expiredList = allApprovals.filter(a => a.status === "EXPIRED");
  const failedList = allApprovals.filter(a => a.status === "FAILED");

  const delivery = await getChannelDeliverySummary(TELEGRAM_PUBLIC_CHANNEL_ID);

  return NextResponse.json({
    success: true,
    timestamp: new Date().toISOString(),
    bot: {
      tokenConfigured: config.isTokenConfigured,
      getMeTest: botTestResult,
      botUsername: botDetails?.username ? `@${botDetails.username}` : TELEGRAM_BOT_USERNAME,
      botId: botDetails?.id ? String(botDetails.id) : TELEGRAM_BOT_ID,
      botName: botDetails?.first_name || "ExamHub AI Guardian",
      lastSuccessfulRequest: new Date().toISOString()
    },
    webhook: {
      registeredUrl: webhookInfo.url || "NOT_SET",
      status: webhookInfo.url ? "ACTIVE" : "INACTIVE",
      pendingUpdateCount: webhookInfo.pendingUpdateCount || 0,
      lastWebhookError: webhookInfo.lastErrorMessage || null,
      lastCallbackReceived: "Real-time via Vercel Edge"
    },
    approvalSystem: {
      pendingApprovalsCount: pendingApprovals.length,
      latestApprovalId: allApprovals[0]?.id || "None",
      latestApprovedAction: approvedList[0]?.title || "None",
      latestRejectedAction: rejectedList[0]?.title || "None",
      expiredRequestsCount: expiredList.length,
      failedExecutionCount: failedList.length,
      totalLedgerCount: allApprovals.length
    },
    channel: {
      channelDestination: TELEGRAM_PUBLIC_CHANNEL_ID,
      botAdminPermissionStatus: channelAdminStatus,
      deliverySummaryAvailable: Boolean(delivery),
      lastPublishingAttempt: delivery?.lastPublishingAttempt ?? null,
      lastTelegramMessageId: delivery?.lastTelegramMessageId ?? null,
      pendingJobsCount: delivery?.pendingJobsCount ?? null,
      publishedJobsCount: delivery?.publishedJobsCount ?? null,
      failedJobsCount: delivery?.failedJobsCount ?? null
    }
  });
}
