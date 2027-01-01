import { createHash } from "node:crypto";

const boards = {
  NTA: "https://nta.ac.in/",
  CBSE: "https://www.cbse.gov.in/cbsenew/cbse.html",
  "UPSC results": "https://www.upsc.gov.in/recruitment-tests/results/",
  "UPSC schedules": "https://www.upsc.gov.in/recruitment-tests/schedule-for-recruitment-tests-and-interviews/"
};
type Board = keyof typeof boards;
export const boardNames = Object.keys(boards) as Board[];

function indiaDay(now: number) {
  return Math.floor((now + 19800000) / 86400000);
}

function dayOf(date: string) {
  const ms = Date.parse(date+"T00:00:00Z");
  return Number.isFinite(ms) && new Date(ms).toISOString().slice(0,10) === date ? ms/86400000 : NaN;
}

// Weight time-sensitive notices in the review queue only. Never infer approval.
export function reviewPriority(item: {title:string; noticeDate:string; category:string}, now:number) {
  const age = indiaDay(now) - dayOf(item.noticeDate);
  const changed = /\b(?:postpon\w*|reschedul\w*|revised|cancelled|corrigendum)\b/i.test(item.title);
  const urgent = /ADMIT_CARD|HALL_TICKET/.test(item.category);
  return (changed ? 5 : urgent ? 2 : 0) - age;
}

function parseUpsc(html:string, results:boolean, now:number) {
  // The official listing embeds the document records as escaped JSON.
  const notices = [];
  const seen = new Set<string>();
  let parsed = 0;
  for (const match of html.replace(/\\"/g,'"').matchAll(/\{[^{}]{0,3000}"documentEnglishUrl"[^{}]{0,3000}\}/g)) {
    let row;
    try { row = JSON.parse(match[0]); } catch { continue; }
    if (typeof row.postName !== "string" || !row.postName.trim() || !/^\d+$/.test(row.vacancyNumber) ||
        !/^https:\/\/www\.upsc\.gov\.in\/uploads\/\d{4}\/\d{2}\/[^/?#\\]+\.pdf$/i.test(row.documentEnglishUrl)) continue;
    const date = (value:string) => dayOf(String(value).split("/").reverse().join("-"));
    const day = date(row.documentDate);
    if (!Number.isFinite(day)) continue;
    parsed++;
    const age = indiaDay(now) - day;
    const url = new URL(row.documentEnglishUrl).href;
    if (age < 0 || age >= (results ? 30 : 7) || seen.has(url) ||
        (row.availableUpTo && !(date(row.availableUpTo) >= indiaDay(now)))) continue;
    seen.add(url);
    notices.push({
      id:"board-"+createHash("sha256").update(url).digest("hex"),
      title:(results ? (url.includes("/RT-WR-") ? "Written result" : url.includes("/RT-FR-") ? "Final result" : "Recruitment result") : "Recruitment test / interview schedule")+" · "+row.postName.trim()+" ("+row.vacancyNumber+")",
      category:results ? "RESULT" : "EXAM", organization:"UPSC", official_notification_url:url,
      noticeDate:new Date(day*86400000).toISOString().slice(0,10)
    });
  }
  if (!parsed) throw new Error("UPSC listing format unavailable");
  return notices;
}

export function parseBoard(board: Board, html: string, now = Date.now()) {
  if (board === "UPSC results" || board === "UPSC schedules") return parseUpsc(html,board === "UPSC results",now);
  const pattern = board === "NTA"
    ? /<content\b[^>]*>([^<]{1,600})<\/content>\s*<a\s+href=["'](\/Download\/Notice\/Notice_\d{14}\.pdf)["']/gi
    : /<a\s+href=["'](documents\/[^"'<>]+\.pdf)["'][^>]*>\s*(?:<i[^>]*>\s*<\/i>)?([^<]{1,600})<\/a>/gi;
  const notices = [];
  const seen = new Set<string>();
  let parsed = 0;
  for (const match of html.matchAll(pattern)) {
    const [raw, path] = board === "NTA" ? [match[1], match[2]] : [match[2], match[1]];
    const url = new URL(path, boards[board]);
    if (url.origin !== new URL(boards[board]).origin || !url.pathname.endsWith(".pdf")) continue;
    const stamp = board === "NTA" ? path.match(/_(\d{4})(\d\d)(\d\d)\d{6}\.pdf$/i)
      : path.match(/(\d\d)(\d\d)(\d{4})\.pdf$/i);
    if (!stamp) continue;
    parsed++;
    const date = board === "NTA" ? stamp[1]+"-"+stamp[2]+"-"+stamp[3] : stamp[3]+"-"+stamp[2]+"-"+stamp[1];
    const day = Date.parse(date+"T00:00:00Z");
    const today = now + 19800000;
    if (!Number.isFinite(day) || new Date(day).toISOString().slice(0,10) !== date ||
        day > today || today-day >= 30*86400000 || seen.has(url.href)) continue;
    const title = raw.replace(/&nbsp;|\uFFFD/g," ").replace(/&amp;/g,"&").replace(/\s+/g," ").trim();
    const category = /\bresults?\b|score\s*cards?/i.test(title) ? "RESULT" :
      /admit cards?|hall tickets?/i.test(title) ? "ADMIT_CARD" :
      /date\s*sheet|time\s*table|\bschedule\b|reschedul|postpon|exam(?:ination)? dates?|exam(?:ination)? (?:to be )?held on/i.test(title) ? "EXAM" : "";
    if (!category || /expected|will be released soon|post.result|tentative/i.test(title)) continue;
    // A board's upload date is not its exam date. Keep time-sensitive
    // notices short-lived and reject explicit dates already past in India.
    const event = title.match(/(?:held on|scheduled for|rescheduled to|exam(?:ination)? date\s*:)\s+(\d{1,2})(?:st|nd|rd|th)?[\s./-]+([a-z]+|\d{1,2})[\s,./-]+(20\d{2})\b/i);
    let examDate = "";
    if (event && category !== "RESULT" && !/postpon|cancel|(?:held on|scheduled for).*reschedul/i.test(title) &&
        !/^\s*(?:to\b|and\b|[-–,]\s*\d)/i.test(title.slice((event.index ?? 0)+event[0].length))) {
      const month = /^\d+$/.test(event[2]) ? Number(event[2]) : 1 + ["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"].indexOf(event[2].slice(0,3).toLowerCase());
      examDate = [event[3],String(month).padStart(2,"0"),event[1].padStart(2,"0")].join("-");
      if (!(dayOf(examDate) >= indiaDay(now))) continue;
    }
    if (category !== "RESULT" && !examDate && today-day >= 7*86400000) continue;
    seen.add(url.href);
    notices.push({
      id: "board-"+createHash("sha256").update(url.href).digest("hex"),
      title, category, organization: board, official_notification_url: url.href, noticeDate: date,
      ...(examDate ? {important_dates:{exam_date:examDate}} : {})
    });
  }
  if (!parsed) throw new Error("Board listing format unavailable");
  return notices;
}

export async function boardNotices(board: Board) {
  const res = await fetch(boards[board], { cache:"no-store", redirect:"error", signal:AbortSignal.timeout(12000) });
  if (!res.ok) throw new Error("Official listing unavailable");
  return parseBoard(board, await res.text());
}

export async function checkBoardDocument(url: string) {
  const parsed = new URL(url);
  if (!Object.values(boards).some(base => new URL(base).origin === parsed.origin)) return false;
  const res = await fetch(url, { redirect:"error", cache:"no-store", signal:AbortSignal.timeout(10000) });
  const reader = res.body?.getReader();
  if (!reader) return false;
  try {
    let header = "";
    while (res.ok && header.length < 5) {
      const chunk = await reader.read();
      if (chunk.done) break;
      header += new TextDecoder().decode(chunk.value.slice(0,5));
    }
    return header.startsWith("%PDF-");
  } finally { await reader.cancel(); }
}
