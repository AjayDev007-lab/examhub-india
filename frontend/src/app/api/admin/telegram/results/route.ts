import { checkBoardDocument } from "@/lib/resultBoards";
import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/backendProxy";
import { resultFeed, validNoticeId, getResultDeliveryStates } from "@/lib/telegramResultFeed";
import { getFirestoreAdminDb } from "@/lib/firebaseAdmin";
import { getLinkedChannel } from "@/lib/telegramChannels";
import { sendTelegramChannelPost } from "@/lib/telegramManager";
import { formatTelegramDates } from "@/lib/telegramDates";

export const dynamic = "force-dynamic";
const escapeHtml = (s: unknown) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export async function GET(request: NextRequest) {
  const unauthorized = await requireAdminSession(request);
  if (unauthorized) return unauthorized;
  try {
    const {updates, unavailable} = await resultFeed();
    const states = await getResultDeliveryStates(updates.map(u => u.id));
    return NextResponse.json({ unavailable, updates: updates.map(u => ({
      id: u.id, noticeDate: u.noticeDate, title: u.title, organization: u.organization, category: u.category,
      source: u.official_notification_url || u.source_url,
      deliveryStatus: states.get(u.id) || "UNCONFIRMED"
    })) });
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
  if (!validNoticeId(body?.id)) return NextResponse.json({ error: "Invalid update ID" }, { status: 400 });
  const db = getFirestoreAdminDb();
  if (!db) return NextResponse.json({ error: "Delivery storage unavailable" }, { status: 503 });
  try {
    const channel = await getLinkedChannel("results");
    if (!channel) return NextResponse.json({ error: "Results channel is not linked" }, { status: 409 });
    const update = (await resultFeed()).updates.find(u => u.id === body.id);
    if (!update) return NextResponse.json({ error: "Verified published update not found" }, { status: 404 });
    if (String(update.id).startsWith("board-") && !await checkBoardDocument(update.official_notification_url).catch(() => false)) {
      return NextResponse.json({ error: "Official PDF unavailable. Nothing was sent." }, { status: 503 });
    }
    const ref = db.collection("telegram_update_deliveries").doc(`results-${update.id}`);
    const reserved = await db.runTransaction(async tx => {
      if ((await tx.get(ref)).exists) return false;
      tx.set(ref, { status: "SENDING", createdAt: new Date().toISOString(), channel });
      return true;
    });
    if (!reserved) return NextResponse.json({ error: "Delivery already recorded. Review its status before retrying." }, { status: 409 });
    const source = update.official_notification_url || update.source_url;
    const dateText = formatTelegramDates(update);
    const text = `<b>ExamHub India — ${escapeHtml(update.category)}</b>\n\n<b>${escapeHtml(update.title)}</b>\n${escapeHtml(update.organization)}\nNotice dated ${escapeHtml(update.noticeDate)}${dateText ? `\n\n${dateText}` : ""}\n\nOfficial notice: ${escapeHtml(source)}`;
    const sent = await sendTelegramChannelPost(text, { customChannel: channel });
    const confirmed = sent.success && Number.isSafeInteger(sent.details?.messageId) && sent.details.messageId > 0;
    await ref.update({ status: confirmed ? "SENT" : "UNCONFIRMED", messageId: sent.details?.messageId || null, updatedAt: new Date().toISOString() });
    return NextResponse.json({ success: confirmed, status: confirmed ? "SENT" : "UNCONFIRMED" }, { status: confirmed ? 200 : 502 });
  } catch { return NextResponse.json({ error: "Delivery could not be confirmed. Check the delivery record before retrying." }, { status: 503 }); }
}
