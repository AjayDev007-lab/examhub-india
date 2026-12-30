import { rankedPendingReviews } from "./guardianLearning";

export async function formatPendingJobReviews(): Promise<string> {
  try {
    const pending = (await rankedPendingReviews()).slice(0, 5);
    if (!pending.length) return "No jobs are currently pending approval.";
    const lines = pending.map(({ job }) => {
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