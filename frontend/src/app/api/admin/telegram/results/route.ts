import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/backendProxy";
import { getBackendUrl } from "@/lib/backendUrl";
import { getFirestoreAdminDb } from "@/lib/firebaseAdmin";
import { getLinkedChannel } from "@/lib/telegramChannels";
import { sendTelegramChannelPost } from "@/lib/telegramManager";
import { formatTelegramDates } from "@/lib/telegramDates";

export const dynamic = "force-dynamic";
const categories = ["RESULT", "SCHOOL_RESULT", "EXAM", "ADMIT_CARD"];
const escapeHtml = (s: unknown) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

async function verifiedUpdates(): Promise<any[]> {
  const base = getBackendUrl().replace(/\/+$/, "");
  const groups = await Promise.all(categories.map(async category => {
    const response = await fetch(`${base}/api/updates?category=${category}&limit=100`, { cache: "no-store", signal: AbortSignal.timeout(20000) });
    if (!response.ok) throw new Error("Updates unavailable");
    const data = await response.json();
    return Array.isArray(data.updates) ? data.updates : [];
  }));
  return groups.flat().filter(u => u.is_officially_verified === true && u.verification_badge === "OFFICIALLY_VERIFIED" && /^https:\/\//i.test(u.official_notification_url || u.source_url || ""));
}

export async function GET(request: NextRequest) {
  const unauthorized = await requireAdminSession(request);
  if (unauthorized) return unauthorized;
  try {
    const updates = await verifiedUpdates();
    return NextResponse.json({ updates: updates.map(u => ({ id: u.id, title: u.title, organization: u.organization, category: u.category, source: u.official_notification_url || u.source_url })) });
  } catch { return NextResponse.json({ error: "Verified updates unavailable" }, { status: 503 }); }
}

export async function POST(request: NextRequest) {
  const unauthorized = await requireAdminSession(request);
  if (unauthorized) return unauthorized;
  // Cookie-authenticated mutations must originate from this site.
  if (request.cookies.get("examhub_token") && request.headers.get("origin") !== request.nextUrl.origin) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }
  const body = await request.json().catch(() => null);
  if (!Number.isSafeInteger(body?.id) || body.id < 1) return NextResponse.json({ error: "Invalid update ID" }, { status: 400 });
  const db = getFirestoreAdminDb();
  if (!db) return NextResponse.json({ error: "Delivery storage unavailable" }, { status: 503 });
  try {
    const channel = await getLinkedChannel("results");
    if (!channel) return NextResponse.json({ error: "Results channel is not linked" }, { status: 409 });
    const update = (await verifiedUpdates()).find(u => u.id === body.id);
    if (!update) return NextResponse.json({ error: "Verified published update not found" }, { status: 404 });
    const ref = db.collection("telegram_update_deliveries").doc(`results-${update.id}`);
    const reserved = await db.runTransaction(async tx => {
      if ((await tx.get(ref)).exists) return false;
      tx.set(ref, { status: "SENDING", createdAt: new Date().toISOString(), channel });
      return true;
    });
    if (!reserved) return NextResponse.json({ error: "Delivery already recorded. Review its status before retrying." }, { status: 409 });
    const source = update.official_notification_url || update.source_url;
    const dateText = formatTelegramDates(update);
    const text = `<b>ExamHub India — ${escapeHtml(update.category)}</b>\n\n<b>${escapeHtml(update.title)}</b>\n${escapeHtml(update.organization)}${dateText ? `\n\n${dateText}` : ""}\n\nOfficial notice: ${escapeHtml(source)}`;
    const sent = await sendTelegramChannelPost(text, { customChannel: channel });
    await ref.update({ status: sent.success ? "SENT" : "UNCONFIRMED", messageId: sent.details?.messageId || null, updatedAt: new Date().toISOString() });
    return NextResponse.json({ success: sent.success, status: sent.success ? "SENT" : "UNCONFIRMED" }, { status: sent.success ? 200 : 502 });
  } catch { return NextResponse.json({ error: "Delivery could not be confirmed. Check the delivery record before retrying." }, { status: 503 }); }
}
