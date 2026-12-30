import { getFirestoreAdminDb } from "./firebaseAdmin";

type Job = { official_notification_url?: string; application_end_date?: string | null };
type Example = { host: string; approved: number };
type Model = { samples: number; active: boolean; validationSize: number; score: (job: Job) => number };

function hostOf(job?: Job) {
  try {
    const url = new URL(job?.official_notification_url || "");
    return url.protocol === "https:" ? url.hostname.replace(/^www\./, "") : "";
  } catch { return ""; }
}

// Estimate approval probability by source, shrinking small samples toward the global rate.
function fit(rows: Example[]) {
  const counts = new Map<string, { yes: number; total: number }>();
  let yes = 0;
  for (const row of rows) {
    const count = counts.get(row.host) || { yes: 0, total: 0 };
    count.yes += row.approved;
    count.total++;
    counts.set(row.host, count);
    yes += row.approved;
  }
  const baseline = (yes + 1) / (rows.length + 2);
  return { baseline, predict(host: string) {
    const c = counts.get(host);
    return c ? (c.yes + 5 * baseline) / (c.total + 5) : baseline;
  }};
}

export async function trainReviewModel(): Promise<Model | null> {
  try {
    const db = getFirestoreAdminDb();
    if (!db) return null;
    const history = await db.collection("job_review_proposals").orderBy("reviewedAt", "desc")
      .limit(200).select("job.official_notification_url", "decision", "status", "reviewedAt").get();
    const rows: Example[] = [];
    for (const doc of history.docs) {
      const record = doc.data();
      const host = hostOf(record.job);
      if (!host || !Number.isFinite(Date.parse(record.reviewedAt))) continue;
      // Older records only have a final status. Never treat a delivery problem as rejection.
      const label = record.decision ?? (record.status === "PUBLISHED" ? "APPROVE" : record.status === "REJECTED" ? "REJECT" : null);
      if (label === "APPROVE" || label === "REJECT") rows.push({ host, approved: Number(label === "APPROVE") });
    }
    const validationSize = rows.length >= 20 ? Math.ceil(rows.length / 4) : 0;
    const recent = rows.slice(0, validationSize);
    const candidate = fit(rows.slice(validationSize));
    const loss = (predict: (host: string) => number) =>
      recent.reduce((sum, row) => sum + (predict(row.host) - row.approved) ** 2, 0);
    const active = validationSize > 0 && loss(candidate.predict) < loss(() => candidate.baseline);
    const model = fit(rows);
    return { samples: rows.length, validationSize, active, score: job => active ? model.predict(hostOf(job)) : 0 };
  } catch { return null; }
}

export function prioritize<T>(jobs: T[], model: Model | null, getJob: (item: T) => Job) {
  const now = Date.now();
  const deadline = (job: Job) => Date.parse(job.application_end_date || "") || Infinity;
  const urgency = (job: Job) => deadline(job) < now ? 2 : deadline(job) <= now + 48 * 3600000 ? 0 : 1;
  return jobs.sort((left, right) => {
    const a = getJob(left), b = getJob(right);
    return urgency(a) - urgency(b) ||
    (urgency(a) === 1 && model?.active ? model.score(b) - model.score(a) : 0) ||
    deadline(a) - deadline(b);
  });
}

export async function rankedPendingReviews() {
  const db = getFirestoreAdminDb();
  if (!db) throw new Error("Review storage unavailable");
  const [snapshot, model] = await Promise.all([
    db.collection("job_review_proposals").where("status", "==", "PENDING_APPROVAL").limit(100).get(),
    trainReviewModel()
  ]);
  const rows = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id, job: doc.data().job || {} }));
  return prioritize(rows, model, row => row.job);
}
