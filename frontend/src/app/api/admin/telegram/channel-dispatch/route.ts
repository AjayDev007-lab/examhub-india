import { NextRequest, NextResponse } from "next/server";
import { sendTelegramChannelPost, formatJobTelegramPost, TELEGRAM_PUBLIC_CHANNEL_ID, TELEGRAM_PUBLIC_CHANNEL_URL } from "@/lib/telegramManager";
import { verifySessionToken } from "@/lib/session";

export async function POST(req: NextRequest) {
  const sessionToken = req.cookies.get("examhub_token")?.value;
  if (!await verifySessionToken(sessionToken, "admin")) {
    return NextResponse.json({ success: false, error: "Administrator authentication required." }, { status: 401 });
  }

  const backend = process.env.BACKEND_URL;
  if (!backend) return NextResponse.json({ success: false, error: "Job service is not configured." }, { status: 503 });

  try {
    const body = await req.json();
    const action = body.action || "DISPATCH_CHANNEL";
    let targetJob: any = null;

    if (body.jobId != null) {
      const jobResponse = await fetch(`${backend}/api/jobs/${encodeURIComponent(String(body.jobId))}`, {
        cache: "no-store",
        signal: AbortSignal.timeout(10000),
      });
      const jobData = await jobResponse.json().catch(() => ({}));
      if (!jobResponse.ok) return NextResponse.json({ success: false, error: jobData.detail || "Job not found." }, { status: jobResponse.status });
      targetJob = jobData;
    }

    if (action === "PREVIEW") {
      if (!targetJob && !body.messageText) return NextResponse.json({ success: false, error: "A live job record is required." }, { status: 400 });
      return NextResponse.json({
        success: true,
        previewText: body.messageText || formatJobTelegramPost(targetJob),
        channel: TELEGRAM_PUBLIC_CHANNEL_ID,
        channelUrl: TELEGRAM_PUBLIC_CHANNEL_URL,
      });
    }

    if (action !== "DISPATCH_CHANNEL") return NextResponse.json({ success: false, error: "Unknown action." }, { status: 400 });
    if (!targetJob) return NextResponse.json({ success: false, error: "A live job record is required to post." }, { status: 400 });
    if (targetJob.status !== "PUBLISHED") return NextResponse.json({ success: false, error: "Publish the job on the website before sending it to Telegram." }, { status: 409 });
    if (targetJob.is_expired) return NextResponse.json({ success: false, error: "This job has passed its closing date and cannot be posted." }, { status: 409 });
    if (targetJob.telegram_channel_status === "POSTED_TO_CHANNEL") return NextResponse.json({ success: false, error: "This job is already recorded as posted. Check the channel before retrying." }, { status: 409 });
    if (targetJob.telegram_channel_status === "UNCERTAIN_DELIVERY") return NextResponse.json({ success: false, error: "The previous delivery result is uncertain. Check the channel before retrying to avoid a duplicate." }, { status: 409 });

    const deliveryEndpoint = `${backend}/api/jobs/${encodeURIComponent(String(targetJob.slug || targetJob.id))}/telegram-delivery`;
    const recordDelivery = async (status: string, messageId?: number | string, errorMessage?: string) => {
      const response = await fetch(deliveryEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${sessionToken}` },
        body: JSON.stringify({
          channel: TELEGRAM_PUBLIC_CHANNEL_ID,
          status,
          message_id: messageId == null ? null : String(messageId),
          error_message: errorMessage || null,
        }),
        cache: "no-store",
        signal: AbortSignal.timeout(10000),
      });
      if (!response.ok) throw new Error("Could not save the Telegram delivery state.");
    };

    try {
      await recordDelivery("UNCERTAIN", undefined, "Dispatch started. Check the channel if this attempt is interrupted.");
    } catch {
      return NextResponse.json({ success: false, error: "Could not record dispatch state. No Telegram message was sent." }, { status: 503 });
    }

    const messageText = typeof body.messageText === "string" && body.messageText.trim()
      ? body.messageText.trim()
      : formatJobTelegramPost(targetJob);
    const result = await sendTelegramChannelPost(messageText);
    const deliveryStatus = result.success ? "SENT" : result.message.startsWith("Network error") ? "UNCERTAIN" : "FAILED";
    let logError: string | null = null;

    try {
      await recordDelivery(deliveryStatus, result.details?.messageId, result.success ? undefined : result.message);
    } catch {
      logError = "The delivery state could not be updated; check the channel before retrying.";
    }

    return NextResponse.json({
      success: result.success,
      status: result.status,
      message: logError && result.success ? `${result.message} ${logError}` : result.message,
      messageId: result.details?.messageId,
      channel: TELEGRAM_PUBLIC_CHANNEL_ID,
      channelUrl: TELEGRAM_PUBLIC_CHANNEL_URL,
      postedAt: result.success ? new Date().toISOString() : null,
      details: result.details,
      deliveryRecorded: !logError,
    }, { status: result.success ? 200 : 502 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message || "Telegram dispatch failed." }, { status: 500 });
  }
}
