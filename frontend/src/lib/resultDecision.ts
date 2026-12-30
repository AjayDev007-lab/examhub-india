import { checkBoardDocument } from "./resultBoards";
import { getFirestoreAdminDb } from "./firebaseAdmin";
import { getLinkedChannel } from "./telegramChannels";
import { sendTelegramChannelPost } from "./telegramManager";
import { formatTelegramDates } from "./telegramDates";

import { resultFeed, getResultDeliveryStates } from "./telegramResultFeed";
import { createHash } from "node:crypto";

const escapeHtml = (s: unknown) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function resultToken(item: any, channel: string) {
  const content = [item.id, item.title, item.organization, item.category, item.noticeDate,
    item.official_notification_url, formatTelegramDates(item), channel];
  return createHash("sha256").update(JSON.stringify(content)).digest("base64url");
}

export async function decideResult(token: string, approve: boolean, retryVersion?: string) {
  const fail = (status: number, message: string) => ({ success:false, status, message });
  const db = getFirestoreAdminDb();
  if (!db) return fail(503, "Delivery storage unavailable");
  try {
    const channel = await getLinkedChannel("results");
    if (!channel) return fail(409, "Results channel is not linked");
    const update = (await resultFeed()).updates.find(u => resultToken(u, channel) === token);
    if (!update) return fail(409, "Notice unavailable or changed. Refresh the list before deciding.");
    if (approve && String(update.id).startsWith("board-") && !await checkBoardDocument(update.official_notification_url).catch(() => false)) {
      return fail(503, "Official PDF unavailable. Nothing was sent.");
    }
    const ref = db.collection("telegram_update_deliveries").doc(`results-${update.id}`);

    const reserved = await db.runTransaction(async tx => {
      const existing = await tx.get(ref);
      const prior = existing.data();
      if (retryVersion) {
        if (!approve || !prior || !["UNCONFIRMED","FAILED"].includes(prior.status) ||
            prior.channel !== channel || prior.messageId || prior.updatedAt !== retryVersion) return "changed, refresh required";
        tx.update(ref, { status:"SENDING", retryOf:retryVersion, updatedAt:new Date().toISOString() });
        return null;
      }
      if (existing.exists) return String(prior?.status || "UNCONFIRMED");
      tx.set(ref, { status: approve ? "SENDING" : "REJECTED", createdAt: new Date().toISOString(), channel });
      return null;
    });
    if (reserved) return fail(409, "Already recorded: " + reserved + ". No new post was sent.");
    if (!approve) return { success:true, status:200, message:"Rejected. Nothing was published." };
    const source = update.official_notification_url || update.source_url;
    const dateText = formatTelegramDates(update);
    const text = `<b>ExamHub India — ${escapeHtml(update.category)}</b>\n\n<b>${escapeHtml(update.title)}</b>\n${escapeHtml(update.organization)}\nNotice dated ${escapeHtml(update.noticeDate)}${dateText ? `\n\n${dateText}` : ""}\n\nOfficial notice: ${escapeHtml(source)}`;
    const sent = await sendTelegramChannelPost(text, { customChannel: channel, disablePreview:true });
    const confirmed = sent.success && Number.isSafeInteger(sent.details?.messageId) && sent.details.messageId > 0;
    const code = Number(sent.details?.error_code);
    const rejected = sent.details?.ok === false && code >= 400 && code < 500;
    const status = confirmed ? "SENT" : rejected ? "FAILED" : "UNCONFIRMED";
    const reason = sent.status === "FORBIDDEN" ? "Check the channel ID and bot posting rights." :
      code === 429 ? "Telegram rate limit. Wait before trying again." :
      rejected ? "Telegram rejected this message (HTTP " + code + ")." :
      "Telegram did not confirm delivery. Check the channel before trying again.";
    await ref.update({ status, messageId: confirmed ? sent.details.messageId : null,
      failure: confirmed ? null : reason, updatedAt: new Date().toISOString() });
    return confirmed
      ? { success:true, status:200, message:"Published to Results & Dates. Telegram message #" + sent.details.messageId }
      : fail(502, reason);
  } catch {
    return fail(503, "Unable to confirm this decision. Check the delivery status.");
  }
}

export async function pendingResultSummary() {
  const [{updates, unavailable}, channel] = await Promise.all([resultFeed(), getLinkedChannel("results")]);
  const states = await getResultDeliveryStates(updates.map(item => item.id));
  const pending = updates.filter(item => states.get(item.id) === "PENDING_REVIEW");
  const review = [...states.values()].filter(state => ["FAILED","UNCONFIRMED","SENDING"].includes(state)).length;
  const visible = pending.slice(0, 4);
  const text = [
    "Results & dates awaiting review: " + pending.length,
    ...(review ? [review + " deliveries need checking. Open the admin page below to review."] : []),
    ...visible.map((item,i) => (i+1) + ". " + item.organization + " · " + item.noticeDate + " · " + item.title.slice(0,180)),
    ...(unavailable.length ? ["Unavailable: " + unavailable.join(", ")] : []),
    ...(!channel ? ["Results channel not linked."] : visible.length ? ["Check the official notice before approving publication to Results & Dates."] : []),
    "https://examhub-india.vercel.app/admin/telegram-channels"
  ].join("\n");
  const keyboard = channel ? visible.map((item,i) => {
    const token = resultToken(item,channel);
    return [
      { text:"Notice " + (i+1), url:item.official_notification_url },
      { text:"Approve " + (i+1), callback_data:"ryes_"+token },
      { text:"Reject " + (i+1), callback_data:"rno_"+token }
    ];
  }) : [];
  return {text, replyMarkup: keyboard.length ? {inline_keyboard:keyboard} : undefined};
}
