import { getFirestoreAdminDb } from "./firebaseAdmin";
import { getTelegramConfig, sendTelegramInteractiveApproval } from "./telegramManager";

type JobAlert = {
  title: string;
  organization_name: string;
  qualification: string;
  experience_required: string;
  location: string;
  vacancies_count: number | null;
  salary_range?: string;
  application_start_date?: string | null;
  application_end_date: string | null;
  official_notification_url: string;
  official_application_url: string;
};

export function formatAdminJobAlert(job: JobAlert): string {
  const lines = [
    "ExamHub India — verified job for admin review",
    `Job: ${job.title}`,
    `Organization: ${job.organization_name}`,
    `Location: ${job.location || "See official notice"}`,
    `Qualification: ${job.qualification || "See official notice"}`,
    `Experience: ${job.experience_required || "See official notice"}`,
    `Vacancies: ${job.vacancies_count ?? "See official notice"}`,
    ...(job.salary_range ? [`Salary: ${job.salary_range}`] : []),
    `Application dates: ${job.application_start_date || "See official notice"} to ${job.application_end_date || "See official notice"}`,
    `Official notice: ${job.official_notification_url}`,
    `Apply: ${job.official_application_url}`,
    "Review and approve: https://examhub-india.vercel.app/admin/job-review",
  ];
  return lines.join("\n").slice(0, 3900);
}

export async function notifyAdminOfVerifiedJob(job: JobAlert, proposalId: string): Promise<"SENT" | "SKIPPED" | "FAILED"> {
  if (!getTelegramConfig().isEnabled) return "SKIPPED";
  const db = getFirestoreAdminDb();
  if (!db) return "SKIPPED";
  if (!/^[a-f0-9]{64}$/.test(proposalId)) return "FAILED";
  const key = proposalId;
  const ref = db.collection("telegram_admin_job_notifications").doc(key);
  try {
    const claimed = await db.runTransaction(async (tx) => {
      const review = await tx.get(db.collection("job_review_proposals").doc(proposalId));
      if (review.data()?.status !== "PENDING_APPROVAL") return false;
      const snapshot = await tx.get(ref);
      const previous = snapshot.data();
      if (previous?.status === "SENT" || (previous?.retryAfterMs || 0) > Date.now()) return false;
      tx.set(ref, { status: "PENDING", retryAfterMs: Date.now() + 15 * 60_000 }, { merge: true });
      return true;
    });
    if (!claimed) return "SKIPPED";
    const htmlText = formatAdminJobAlert(job).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const delivery = await sendTelegramInteractiveApproval({
      htmlText, kind: "job_review", approvalId: Buffer.from(proposalId, "hex").toString("base64url")
    });
    await ref.set({
      status: delivery.success ? "SENT" : "FAILED",
      retryAfterMs: delivery.success ? 0 : Date.now() + 15 * 60_000,
      updatedAt: new Date().toISOString(),
    }, { merge: true });
    return delivery.success ? "SENT" : "FAILED";
  } catch {
    // A notification failure must not interrupt job discovery.
    return "FAILED";
  }
}
