import { getBackendUrl } from "./backendUrl";
import { getFirestoreAdminDb } from "./firebaseAdmin";

const categories = ["RESULT", "SCHOOL_RESULT", "EXAM", "ADMIT_CARD"];
export async function verifiedUpdates(): Promise<any[]> {
  const base = getBackendUrl().replace(/\/+$/, "");
  const groups = await Promise.all(categories.map(async category => {
    const response = await fetch(`${base}/api/updates?category=${category}&limit=100`, { cache: "no-store", signal: AbortSignal.timeout(20000) });
    if (!response.ok) throw new Error("Updates unavailable");
    const data = await response.json();
    return Array.isArray(data.updates) ? data.updates : [];
  }));
  return groups.flat().filter(u => u.is_officially_verified === true && u.verification_badge === "OFFICIALLY_VERIFIED" && /^https:\/\//i.test(u.official_notification_url || u.source_url || ""));
}


export async function countPendingResultReviews(): Promise<number> {
  const db = getFirestoreAdminDb();
  if (!db) throw new Error("Review storage unavailable");
  const updates = await verifiedUpdates();
  const ids = [...new Set(updates.map(item => item.id).filter(id => Number.isSafeInteger(id) && id > 0))];
  let pending = 0;
  for (let i = 0; i < ids.length; i += 100) {
    const refs = ids.slice(i, i + 100).map(id => db.collection("telegram_update_deliveries").doc(`results-${id}`));
    const docs = await db.getAll(...refs);
    pending += docs.filter(doc => !doc.exists).length;
  }
  return pending;
}
