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


export async function getResultDeliveryStates(ids: number[]): Promise<Map<number, string>> {
  const db = getFirestoreAdminDb();
  if (!db) throw new Error("Review storage unavailable");
  const unique = [...new Set(ids.filter(id => Number.isSafeInteger(id) && id > 0))];
  const states = new Map<number, string>();
  for (let i = 0; i < unique.length; i += 100) {
    const batch = unique.slice(i, i + 100);
    const refs = batch.map(id => db.collection("telegram_update_deliveries").doc(`results-${id}`));
    const docs = await db.getAll(...refs);
    docs.forEach((doc, index) => states.set(batch[index], doc.exists ? String(doc.data()?.status || "UNCONFIRMED") : "PENDING_REVIEW"));
  }
  return states;
}

export async function countPendingResultReviews(): Promise<number> {
  const updates = await verifiedUpdates();
  const states = await getResultDeliveryStates(updates.map(item => item.id));
  return [...states.values()].filter(status => status === "PENDING_REVIEW").length;
}
