import { createHash } from "node:crypto";
import { getFirestoreAdminDb } from "@/lib/firebaseAdmin";

export const VERIFIED_JOB_FEED_COLLECTION = "verified_job_feed";

export function createNotificationRevision(job: Record<string, any>): string {
  const materialFields = {
    title: job.title,
    organization_name: job.organization_name,
    application_end_date: job.application_end_date || null,
    vacancies_count: job.vacancies_count ?? job.total_vacancies ?? null,
    qualification: job.qualification || null,
    salary_range: job.salary_range || job.pay_scale || null,
    official_application_url: job.official_application_url || job.official_apply_url || null,
    official_notification_pdf: job.official_notification_pdf || job.official_notification_pdf_url || null
  };
  return createHash("sha256").update(JSON.stringify(materialFields)).digest("hex");
}

export function formatVerifiedJob(job: Record<string, any>): Record<string, any> {
  const deadline = job.application_end_date ? new Date(job.application_end_date).getTime() : null;
  const daysLeft = deadline === null || !Number.isFinite(deadline) ? null : (deadline - Date.now()) / 86400000;
  return {
    ...job,
    total_vacancies: job.vacancies_count ?? job.total_vacancies ?? null,
    last_date_to_apply: job.application_end_date || null,
    official_apply_url: job.official_application_url || job.official_apply_url || null,
    official_notification_pdf_url: job.official_notification_pdf || job.official_notification_pdf_url || null,
    source_name: job.source_name || job.verification_source || "Official recruitment portal",
    view_count: Number(job.view_count || 0),
    apply_clicks_count: Number(job.apply_clicks_count || 0),
    is_expired: deadline !== null && daysLeft !== null && daysLeft < 0,
    is_closing_soon: daysLeft !== null && daysLeft >= 0 && daysLeft <= 3,
    is_saved: false
  };
}

/** Store verified jobs in Firestore so the public feed survives serverless restarts. */
export async function upsertVerifiedJobs(jobs: any[]): Promise<number> {
  const db = getFirestoreAdminDb();
  if (!db) throw new Error("Firestore Admin is unavailable; the verified job feed was not saved.");
  let saved = 0;
  const now = new Date().toISOString();

  for (let offset = 0; offset < jobs.length; offset += 400) {
    const batch = db.batch();
    const chunk = jobs.slice(offset, offset + 400);
    for (const job of chunk) {
      const slug = String(job.slug || "").trim().toLowerCase();
      if (!slug) continue;
      const id = createHash("sha256").update(slug).digest("hex");
      const ref = db.collection(VERIFIED_JOB_FEED_COLLECTION).doc(id);
      const previous = await ref.get();
      batch.set(ref, {
        ...job,
        slug,
        notification_revision: job.notification_revision || createNotificationRevision(job),
        status: job.status === "EXPIRED" ? "EXPIRED" : "PUBLISHED",
        published_at: previous.exists ? previous.data()?.published_at || now : now,
        last_verified_at: now,
        updated_at: now
      }, { merge: true });
      saved++;
    }
    await batch.commit();
  }
  return saved;
}

export async function getVerifiedJobBySlug(slug: string): Promise<Record<string, any> | null> {
  const db = getFirestoreAdminDb();
  if (!db) return null;
  const snapshot = await db.collection(VERIFIED_JOB_FEED_COLLECTION).where("slug", "==", slug.toLowerCase()).limit(1).get();
  return snapshot.empty ? null : formatVerifiedJob(snapshot.docs[0]!.data());
}

export async function listVerifiedJobs(): Promise<Record<string, any>[] | null> {
  const db = getFirestoreAdminDb();
  if (!db) return null;
  const snapshot = await db.collection(VERIFIED_JOB_FEED_COLLECTION).get();
  return snapshot.docs.map((doc) => formatVerifiedJob(doc.data()));
}
