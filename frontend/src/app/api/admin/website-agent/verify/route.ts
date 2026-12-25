import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/backendProxy";
import { agentErrorResponse, callWebsiteAgent } from "@/lib/websiteAgent";
import { sendTelegramAdminAlert } from "@/lib/telegramManager";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const unauthorized = await requireAdminSession(request);
  if (unauthorized) return unauthorized;
  let body: { url?: unknown; organization_name?: unknown };
  try { body = await request.json(); } catch {
    return NextResponse.json({ success: false, error: "Send a valid JSON request." }, { status: 400 });
  }
  if (typeof body.url !== "string") return NextResponse.json({ success: false, error: "A website URL is required." }, { status: 400 });
  let url: URL;
  try { url = new URL(body.url); } catch {
    return NextResponse.json({ success: false, error: "Enter a valid public website URL." }, { status: 400 });
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    return NextResponse.json({ success: false, error: "Only public HTTP or HTTPS websites can be checked." }, { status: 400 });
  }
  const result = await callWebsiteAgent("/websites/verify", {
    method: "POST",
    body: JSON.stringify({ url: url.toString(), organization_name: typeof body.organization_name === "string" ? body.organization_name.slice(0, 300) : null }),
  });
  if (!result.ok) return agentErrorResponse(result);
  const report = result.data as { analysis?: { classification?: unknown; summary?: unknown } } | null;
  const classification = typeof report?.analysis?.classification === "string" ? report.analysis.classification : "Not reported";
  const summary = typeof report?.analysis?.summary === "string" ? report.analysis.summary.slice(0, 2500) : "No summary returned.";
  const message = [
    "ExamHub Website Agent — verification completed",
    `Website: ${url.origin}${url.pathname}`.slice(0, 600),
    `Classification: ${classification.slice(0, 100)}`,
    `Summary: ${summary}`,
    "Review the full report in ExamHub Admin before publishing.",
  ].join("\n\n");
  let telegramStatus = "FAILED";
  try {
    const delivery = await sendTelegramAdminAlert(message, { parseMode: "NONE" });
    telegramStatus = delivery.status;
  } catch {
    // A notification failure must not discard a completed verification.
  }
  return NextResponse.json({ success: true, result: result.data, telegram: { status: telegramStatus } }, { status: 200 });
}
