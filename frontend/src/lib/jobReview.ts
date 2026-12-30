import { createHash } from "node:crypto";
import { getFirestoreAdminDb } from "./firebaseAdmin";

export const JOB_REVIEW_COLLECTION = "job_review_proposals";

export async function saveJobForReview(job: Record<string, unknown>): Promise<string | null> {
  const db = getFirestoreAdminDb();
  if (!db) return null;
  const key = createHash("sha256").update(JSON.stringify([
    job.organization_name, job.title, job.official_notification_url, job.application_end_date,
  ])).digest("hex");
  try {
    const ref = db.collection(JOB_REVIEW_COLLECTION).doc(key);
    await db.runTransaction(async tx => {
      const snapshot = await tx.get(ref);
      if (!snapshot.exists) tx.set(ref, {
        status: "PENDING_APPROVAL", job: JSON.parse(JSON.stringify(job)),
        createdAt: new Date().toISOString(),
      });
    });
    return key;
  } catch { return null; }
}

export async function decideJobReview(id: string, decision: "APPROVE" | "REJECT", actor: string) {
  if (!/^[a-f0-9]{64}$/.test(id)) return { success: false, message: "Invalid proposal ID." };
  const db = getFirestoreAdminDb();
  if (!db) return { success: false, message: "Review storage unavailable." };
  const ref = db.collection(JOB_REVIEW_COLLECTION).doc(id);
  const job = await db.runTransaction(async tx => {
    const doc = await tx.get(ref);
    if (!doc.exists || doc.data()?.status !== "PENDING_APPROVAL") return null;
    tx.update(ref, { decision, status: decision === "APPROVE" ? "APPROVING" : "REJECTED", reviewedAt: new Date().toISOString(), reviewedBy: actor });
    return doc.data()?.job;
  });
  if (!job) return { success: false, message: "Proposal is no longer pending." };
  if (decision === "REJECT") return { success: true, message: "Job rejected." };
  try {
    const { processAndAutoPublishJob } = await import("./aiJobVerification");
    const result = await processAndAutoPublishJob(job, { adminApproved: true, approvalReviewId: id });
    await ref.update({ status: result.published ? "PUBLISHED" : "REVIEW_REQUIRED", result: JSON.parse(JSON.stringify(result)) });
    return { success: result.published, message: result.published ? "Job published." : result.reasons.join(" "), result };
  } catch {
    await ref.update({ status: "REVIEW_REQUIRED" }).catch(() => null);
    return { success: false, message: "Publication was not confirmed. Review delivery before retrying." };
  }
}
