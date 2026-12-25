import { getFirestoreAdminDb } from "./firebaseAdmin";
import { JOB_REVIEW_COLLECTION } from "./jobReview";

export async function formatPendingJobReviews(): Promise<string> {
  const db = getFirestoreAdminDb();
  if (!db) return "Job review storage is unavailable. Please try again later.";
  try {
    const snapshot = await db.collection(JOB_REVIEW_COLLECTION).where("status", "==", "PENDING_APPROVAL").limit(5).get();
    if (snapshot.empty) return "No jobs are currently pending approval.";
    const lines = snapshot.docs.map(doc => {
      const job = doc.data().job ?? {};
      return [String(job.title || "Untitled job").slice(0, 160),
        String(job.organization_name || "").slice(0, 100),
        `Deadline: ${String(job.application_end_date || "See notice").slice(0, 40)}`,
        String(job.official_notification_url || "").slice(0, 400)].filter(Boolean).join("\n");
    });
    return ["Pending job reviews (up to 5)", ...lines,
      "Review: https://examhub-india.vercel.app/admin/job-review"].join("\n\n").slice(0, 3900);
  } catch {
    return "Job review storage is unavailable. Please try again later.";
  }
}