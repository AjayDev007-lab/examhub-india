import { randomUUID } from "node:crypto";
import { getBackendUrl } from "./backendUrl";
import { getFirestoreAdminDb } from "./firebaseAdmin";
import { checkChannelPosting, getLinkedChannel } from "./telegramChannels";
import { getSanitizedTelegramBotToken } from "./telegramManager";

type State = "OK" | "WARNING" | "UNAVAILABLE";
export type GuardianCheck = { area: string; state: State; detail: string; latencyMs?: number };
export type PlatformReport = { id: string; checkedAt: string; state: State; checks: GuardianCheck[] };
const REPORTS = "platform_guardian_reports";
const SITE = "https://examhub-india.vercel.app";

async function probe(area: string, url: string, shape?: "json" | "jobs" | "updates" | "exams" | "protected"): Promise<GuardianCheck> {
  const start = Date.now();
  try {
    const response = await fetch(url, { cache: "no-store", redirect: "manual", signal: AbortSignal.timeout(8000) });
    const latencyMs = Date.now() - start;
    if (shape === "protected") {
      const guarded = [401, 403, 307, 308].includes(response.status);
      return { area, state: guarded ? "OK" : "WARNING", detail: guarded ? "Unauthenticated request blocked" : `Unexpected HTTP ${response.status}`, latencyMs };
    }
    if (!response.ok) return { area, state: "UNAVAILABLE", detail: `HTTP ${response.status}`, latencyMs };
    if (shape) {
      const data = await response.json();
      if (shape !== "json" && !Array.isArray(data?.[shape])) {
        // Some API versions return a plain array.
        if (!Array.isArray(data)) return { area, state: "WARNING", detail: "Unexpected response format", latencyMs };
      }
    }
    return { area, state: latencyMs > 5000 ? "WARNING" : "OK", detail: latencyMs > 5000 ? "Responding slowly" : "Responding", latencyMs };
  } catch { return { area, state: "UNAVAILABLE", detail: "Request timed out or response was invalid", latencyMs: Date.now() - start }; }
}

async function storageChecks(): Promise<GuardianCheck[]> {
  const db = getFirestoreAdminDb();
  if (!db) return [{ area: "Firestore", state: "UNAVAILABLE", detail: "Admin storage is not configured" }];
  const start = Date.now();
  try {
    const [runs, failed, pending, queued, uncertain, scheduled] = await Promise.all([
      db.collection("job_discovery_runs").orderBy("timestamp", "desc").limit(1).get(),
      db.collection("telegram_publishing_queue").where("status", "in", ["FAILED", "UNCERTAIN_DELIVERY"]).limit(10).get(),
      db.collection("job_review_proposals").where("status", "==", "PENDING_APPROVAL").count().get(),
      db.collection("telegram_publishing_queue").where("status", "in", ["PENDING","RETRYING","RATE_LIMITED"]).count().get(),
      db.collection("telegram_update_deliveries").where("status", "in", ["UNCONFIRMED","SENDING"]).count().get(),
      db.collection("discovery_execution_logs").orderBy("actualExecutionTime","desc").limit(1).get()
    ]);
    const run = runs.docs[0]?.data();
    const timestamp = Date.parse(String(run?.timestamp || ""));
    const recent = Number.isFinite(timestamp) && Date.now() - timestamp < 36 * 60 * 60 * 1000;
    return [
      { area: "Firestore", state: "OK", detail: "Production collections readable", latencyMs: Date.now() - start },
      { area: "Job discovery", state: recent && !run?.sourceErrors?.length ? "OK" : "WARNING",
        detail: run ? `${run.timestamp} · ${run.totalDiscovered} found · ${run.verifiedCount} verified · ${run.sourceErrors?.length ?? 0} source errors` : "No recorded discovery run" },
      { area: "Scheduled scan", state: Date.now() - Date.parse(scheduled.docs[0]?.data()?.actualExecutionTime || "") < 36 * 3600000 ? "OK" : "WARNING",
        detail: scheduled.docs[0]?.data()?.actualExecutionTime || "No scheduled scan recorded" },
      { area: "Jobs awaiting approval", state: "OK", detail: String(pending.data().count) },
      { area: "Queued jobs", state: "OK", detail: String(queued.data().count) },
      { area: "Result deliveries needing review", state: uncertain.data().count ? "WARNING" : "OK", detail: String(uncertain.data().count) },
      { area: "Publishing queue", state: failed.empty ? "OK" : "WARNING", detail: failed.empty ? "No failed or uncertain deliveries in checked records" : `${failed.size}${failed.size === 10 ? "+" : ""} failed or uncertain deliveries need review` }
    ];
  } catch { return [{ area: "Firestore", state: "UNAVAILABLE", detail: "Collection read failed" }]; }
}

async function telegramChecks(): Promise<GuardianCheck[]> {
  const token = getSanitizedTelegramBotToken();
  if (!token) return [{ area: "Telegram", state: "UNAVAILABLE", detail: "Bot token is not configured" }];
  const roles = ["results", "privateJobs"] as const;
  return Promise.all([
    (async (): Promise<GuardianCheck> => {
      try {
        const response = await fetch(`https://api.telegram.org/bot${token}/getMe`, { cache: "no-store", signal: AbortSignal.timeout(8000) });
        const data = await response.json();
        return { area: "Telegram bot", state: data.ok ? "OK" : "UNAVAILABLE", detail: data.ok ? "Bot API authenticated" : "Bot API rejected authentication" };
      } catch { return { area: "Telegram bot", state: "UNAVAILABLE", detail: "Bot API unreachable" }; }
    })(),
    ...["government", ...roles].map(async (role): Promise<GuardianCheck> => {
      const area = role === "government" ? "Government channel" : role === "results" ? "Results channel" : "Private Jobs channel";
      try {
        const id = role === "government" ? process.env.TELEGRAM_CHANNEL_ID?.trim() : await getLinkedChannel(role as "results" | "privateJobs");
        if (!id) return { area, state: "WARNING", detail: "Channel not linked" };
        const result = await checkChannelPosting(token, id);
        return { area, state: result.ok ? "OK" : "UNAVAILABLE", detail: result.reason };
      } catch { return { area, state: "UNAVAILABLE", detail: "Channel permission check failed" }; }
    })
  ]);
}

export async function runPlatformGuardian(): Promise<PlatformReport> {
  const backend = getBackendUrl();
  const [web, storage, telegram] = await Promise.all([
    Promise.all([
      probe("Website homepage", `${SITE}/`),
      probe("Website jobs page", `${SITE}/jobs`),
      probe("Website results page", `${SITE}/results`),
      probe("App-facing jobs API", `${SITE}/api/jobs?limit=1`, "jobs"),
      probe("App-facing exams API", `${SITE}/api/exams?limit=1`, "exams"),
      probe("App-facing updates API", `${SITE}/api/updates?limit=1`, "updates"),
      probe("Backend health", `${backend}/api/health`, "json"),
      probe("Admin API access control", `${SITE}/api/admin/telegram/channels`, "protected")
    ]),
    storageChecks(), telegramChecks()
  ]);
  const checks = [...web, ...storage, ...telegram];
  const state: State = checks.some(c => c.state === "UNAVAILABLE") ? "UNAVAILABLE" : checks.some(c => c.state === "WARNING") ? "WARNING" : "OK";
  const report: PlatformReport = { id: randomUUID(), checkedAt: new Date().toISOString(), state, checks };
  const db = getFirestoreAdminDb();
  if (db) await db.collection(REPORTS).doc(report.id).set(report);
  return report;
}

export async function latestPlatformReport(): Promise<PlatformReport | null> {
  const db = getFirestoreAdminDb();
  if (!db) throw new Error("Guardian storage unavailable");
  const snapshot = await db.collection(REPORTS).orderBy("checkedAt", "desc").limit(1).get();
  return snapshot.empty ? null : snapshot.docs[0].data() as PlatformReport;
}
