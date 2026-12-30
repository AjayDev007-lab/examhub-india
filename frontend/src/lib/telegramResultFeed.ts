import { getBackendUrl } from "./backendUrl";
import { getFirestoreAdminDb } from "./firebaseAdmin";

import { boardNotices } from "./resultBoards";

type NoticeId = number | string;
export function validNoticeId(id: unknown): id is NoticeId {
  return typeof id === "number" ? Number.isSafeInteger(id) && id > 0 :
    typeof id === "string" && /^(board-[a-f0-9]{64}|announcement-[1-9]\d{0,15})$/.test(id);
}

async function storedNotices(feed: "updates" | "announcements") {
  const response = await fetch(getBackendUrl()+"/api/"+feed+"?limit=100", {cache:"no-store", signal:AbortSignal.timeout(15000)});
  if (!response.ok) throw new Error("Feed unavailable");
  const data = await response.json();
  const rows = feed === "updates" ? data.updates : data;
  if (!Array.isArray(rows)) throw new Error("Invalid notice data");
  const notices = [];
  for (const row of rows) {
    if (!Number.isSafeInteger(row.id) || row.id <= 0 || !row.title) continue;
    const source = row.official_notification_url || row.source_url || row.circular_url;
    if (!/^https:\/\//i.test(source || "")) continue;
    const stamp = Date.parse(row.circular_date || row.published_at || row.publication_date || row.detection_date);
    if (!Number.isFinite(stamp) || stamp > Date.now() || Date.now()-stamp > 30*86400000) continue;
    if (["EXAM","ADMIT_CARD","TIMETABLE_OUT","HALL_TICKET_RELEASED"].includes(row.category || row.announcement_type)) {
      const when = row.important_dates?.exam_end || row.important_dates?.exam_end_date || row.important_dates?.exam_date;
      const end = Date.parse(String(when || "").slice(0,10)+"T23:59:59+05:30");
      if (Number.isFinite(end) ? end < Date.now() : Date.now()-stamp > 7*86400000) continue;
    }
    const noticeDate = new Date(stamp).toISOString().slice(0,10);
    if (feed === "announcements") {
      if (row.is_verified !== true || !["RESULT_DECLARED","HALL_TICKET_RELEASED","TIMETABLE_OUT","REVALUATION_OUT"].includes(row.announcement_type)) continue;
      notices.push({ id:"announcement-"+row.id, title:row.title, category:row.announcement_type,
        organization:"ExamHub announcements", official_notification_url:source, noticeDate });
    } else if (["RESULT","SCHOOL_RESULT","EXAM","ADMIT_CARD"].includes(row.category) &&
        row.is_officially_verified === true && row.verification_badge === "OFFICIALLY_VERIFIED") {
      notices.push({...row, official_notification_url:source, noticeDate});
    }
  }
  return notices;
}

export async function resultFeed() {
  const labels = ["Daily updates", "Announcements", "NTA", "CBSE"];
  const feeds = await Promise.allSettled([storedNotices("updates"), storedNotices("announcements"), boardNotices("NTA"), boardNotices("CBSE")]);
  const unavailable: string[] = [];
  const byDocument = new Map<string, any>();
  feeds.forEach((feed,index) => {
    if (feed.status === "rejected") { unavailable.push(labels[index]); return; }
    for (const item of feed.value) {
      const key = item.official_notification_url.split("#")[0];
      if (!byDocument.has(key)) byDocument.set(key,item);
    }
  });
  if (unavailable.length === labels.length) throw new Error("No feeds available");
  return { updates:[...byDocument.values()].sort((a,b)=>b.noticeDate.localeCompare(a.noticeDate)), unavailable };
}

export async function getResultDeliveryStates(ids: NoticeId[]): Promise<Map<NoticeId, string>> {
  const db = getFirestoreAdminDb();
  if (!db) throw new Error("Review storage unavailable");
  const unique = [...new Set(ids.filter(validNoticeId))];
  const states = new Map<NoticeId, string>();
  for (let i = 0; i < unique.length; i += 100) {
    const batch = unique.slice(i, i + 100);
    const refs = batch.map(id => db.collection("telegram_update_deliveries").doc(`results-${id}`));
    const docs = await db.getAll(...refs);
    docs.forEach((doc, index) => states.set(batch[index], doc.exists ? String(doc.data()?.status || "UNCONFIRMED") : "PENDING_REVIEW"));
  }
  return states;
}

export async function pendingResultSummary() {
  const {updates, unavailable} = await resultFeed();
  const states = await getResultDeliveryStates(updates.map(item => item.id));
  const pending = updates.filter(item => states.get(item.id) === "PENDING_REVIEW");
  return [
    "Results & dates awaiting review: " + pending.length,
    ...pending.slice(0,4).map(item => item.noticeDate + " · " + item.title.slice(0,130)),
    ...(unavailable.length ? ["Unavailable: " + unavailable.join(", ")] : []),
    "https://examhub-india.vercel.app/admin/telegram-channels"
  ].join("\n");
}
