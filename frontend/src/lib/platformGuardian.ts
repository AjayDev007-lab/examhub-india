import { trainReviewModel } from "./guardianLearning";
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

async function probe(history: PlatformReport[], area: string, url: string, shape?: "json" | "jobs" | "updates" | "exams" | "protected", retry = true): Promise<GuardianCheck> {
  const start = Date.now();
  try {
    const samples = history.flatMap(report => report.checks || []).filter(check => check.area === area && check.state !== "UNAVAILABLE" && check.latencyMs !== undefined)
      .map(check => check.latencyMs!).sort((a,b) => a-b);
    const budget = samples.length >= 5 ? Math.max(8000, Math.min(20000, 2 * samples[Math.ceil(samples.length * 0.9) - 1])) : 12000;
    const response = await fetch(url, { cache: "no-store", redirect: "manual", signal: AbortSignal.timeout(retry ? budget : 8000) });
    const latencyMs = Date.now() - start;
    if (shape === "protected") {
      const guarded = [401, 403, 307, 308].includes(response.status);
      return { area, state: guarded ? "OK" : "WARNING", detail: guarded ? "Unauthenticated request blocked" : `Unexpected HTTP ${response.status}`, latencyMs };
    }
    if (!response.ok) return { area, state: "UNAVAILABLE", detail: `HTTP ${response.status}`, latencyMs };
    if (shape) {
      const data = await response.json();
      if (shape === "json" && (data?.status !== "healthy" || data?.database !== "connected")) {
        return {area,state:"UNAVAILABLE",detail:"Backend did not confirm database health",latencyMs};
      }
      if (shape !== "json" && !Array.isArray(data?.[shape])) {
        // Some API versions return a plain array.
        if (!Array.isArray(data)) return { area, state: "WARNING", detail: "Unexpected response format", latencyMs };
      }
    }
    return { area, state: latencyMs > 5000 ? "WARNING" : "OK", detail: latencyMs > 5000 ? "Responding slowly" : "Responding", latencyMs };
  } catch (err) {
    if (retry && shape && shape !== "protected" && err instanceof Error && err.name === "TimeoutError") {
      const second = await probe(history, area, url, shape, false);
      return {area, latencyMs:Date.now()-start, state:second.state === "OK" ? "WARNING" : second.state,
        detail:second.state === "UNAVAILABLE" ? "Timeout followed by " + second.detail : "First request timed out. Retry: " + second.detail};
    }
    return {area,state:"UNAVAILABLE",detail: err instanceof SyntaxError ? "Invalid JSON response" : "Request failed or timed out",latencyMs:Date.now()-start};
  }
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
      db.collection("telegram_update_deliveries").where("status", "in", ["UNCONFIRMED","SENDING","FAILED"]).count().get(),
      db.collection("discovery_execution_logs").orderBy("actualExecutionTime","desc").limit(1).get()
    ]);
    const run = runs.docs[0]?.data();
    const issues = (run?.sourceTelemetry || []).filter((s: {accessError?: string}) => s.accessError)
      .map((s: {id: string; httpStatus: number; reviewLinks?: unknown[]}) =>
        s.id.replace(/^src-/, "").toUpperCase() + (s.reviewLinks?.length ? " " + s.reviewLinks.length + " need date review" :
          s.httpStatus === 200 ? " needs review" : s.httpStatus ? " HTTP " + s.httpStatus : " unreachable"));
    const timestamp = Date.parse(String(run?.timestamp || ""));
    const recent = Number.isFinite(timestamp) && Date.now() - timestamp < 36 * 60 * 60 * 1000;
    return [
      { area: "Firestore", state: "OK", detail: "Production collections readable", latencyMs: Date.now() - start },
      { area: "Job discovery", state: recent && !run?.sourceErrors?.length ? "OK" : "WARNING",
        detail: run ? `${run.timestamp} · ${run.totalDiscovered} found · ${run.verifiedCount} verified · ${run.sourceErrors?.length ?? 0} source errors${issues.length ? " · " + issues.join(", ") : ""}` : "No recorded discovery run" },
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
    (async (): Promise<GuardianCheck> => {
      const area = "Telegram admin webhook";
      if (!process.env.TELEGRAM_WEBHOOK_SECRET) return {area,state:"UNAVAILABLE",detail:"Webhook secret missing"};
      try {
        const res = await fetch("https://api.telegram.org/bot"+token+"/getWebhookInfo", {cache:"no-store",signal:AbortSignal.timeout(8000)});
        const {ok,result} = await res.json();
        if (!ok || result?.url !== SITE + "/api/telegram/webhook") return {area,state:"UNAVAILABLE",detail:"Production webhook registration not confirmed"};
        const allowed = result.allowed_updates;
        if (allowed?.length && !["message","callback_query","channel_post"].every(key => allowed.includes(key))) {
          return {area,state:"WARNING",detail:"Webhook is missing message, button or channel events"};
        }
        const pending = Number(result.pending_update_count || 0);
        const recentError = Date.now()/1000 - Number(result.last_error_date || 0) < 3600;
        return {area,state:recentError || pending > 5 ? "WARNING" : "OK",
          detail:"Registered · " + pending + " pending" + (recentError ? " · Delivery error within the last hour" : "")};
      } catch { return {area,state:"UNAVAILABLE",detail:"Could not read webhook registration"}; }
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
  const db = getFirestoreAdminDb();
  const history = db ? await db.collection(REPORTS).orderBy("checkedAt", "desc").limit(14).get()
    .then(snapshot => snapshot.docs.map(doc => doc.data() as PlatformReport)).catch(() => []) : [];
  const [web, storage, telegram, model] = await Promise.all([
    Promise.all([
      probe(history, "Website homepage", `${SITE}/`),
      probe(history, "Website jobs page", `${SITE}/jobs`),
      probe(history, "Website results page", `${SITE}/results`),
      probe(history, "App-facing jobs API", `${SITE}/api/jobs?limit=1`, "jobs"),
      probe(history, "App-facing exams API", `${SITE}/api/exams?limit=1`, "exams"),
      probe(history, "App-facing updates API", `${SITE}/api/updates?limit=1`, "updates"),
      probe(history, "Backend health", `${backend}/api/health`, "json"),
      probe(history, "Admin API access control", `${SITE}/api/admin/telegram/channels`, "protected")
    ]),
    storageChecks(), telegramChecks(), trainReviewModel()
  ]);
  const checks = [...web, ...storage, ...telegram];
  const recurring = checks.filter(c => c.state !== "OK" && history.length >= 2 &&
    history.slice(0, 2).every(report => report.checks?.some(old => old.area === c.area && old.state !== "OK")));
  if (recurring.length) checks.push({ area: "Repeated problems", state: "WARNING",
    detail: recurring.map(c => c.area).join(", ") + " flagged in three consecutive checks" });
  checks.push({ area: "Review learning", state: model ? "OK" : "WARNING", detail:
    !model ? "History unavailable. Using deadlines." :
    model.active ? "Source ranking active after validation on " + model.validationSize + " recent decisions. Trained on " + model.samples + "." :
    model.samples < 20 ? model.samples + " of 20 decisions collected. Using deadlines." :
    "Source ranking did not improve prediction on recent reviews. Using deadlines." });
  const state: State = checks.some(c => c.state === "UNAVAILABLE") ? "UNAVAILABLE" : checks.some(c => c.state === "WARNING") ? "WARNING" : "OK";
  const report: PlatformReport = { id: randomUUID(), checkedAt: new Date().toISOString(), state, checks };
  if (db) await db.collection(REPORTS).doc(report.id).set(report);
  return report;
}

export async function latestPlatformReport(): Promise<PlatformReport | null> {
  const db = getFirestoreAdminDb();
  if (!db) throw new Error("Guardian storage unavailable");
  const snapshot = await db.collection(REPORTS).orderBy("checkedAt", "desc").limit(1).get();
  return snapshot.empty ? null : snapshot.docs[0].data() as PlatformReport;
}
