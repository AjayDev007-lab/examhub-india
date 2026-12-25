import { createHash } from "node:crypto";
import { getFirestoreAdminDb } from "./firebaseAdmin";

export const JOB_REVIEW_COLLECTION = "job_review_proposals";

export async function saveJobForReview(job: Record<string, unknown>): Promise<boolean> {
  const db = getFirestoreAdminDb();
  if (!db) return false;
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
    return true;
  } catch { return false; }
}
