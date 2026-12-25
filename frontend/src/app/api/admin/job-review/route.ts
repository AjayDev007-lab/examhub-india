import { NextRequest, NextResponse } from "next/server";
import { verifyAdminAuthorization, unauthorizedResponse } from "@/lib/adminAuth";
import { getFirestoreAdminDb } from "@/lib/firebaseAdmin";
import { JOB_REVIEW_COLLECTION } from "@/lib/jobReview";
import { processAndAutoPublishJob } from "@/lib/aiJobVerification";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const auth = verifyAdminAuthorization(request);
  if (!auth.authorized) return unauthorizedResponse(auth);
  const db = getFirestoreAdminDb();
  if (!db) return NextResponse.json({ error: "Review storage unavailable" }, { status: 503 });
  try {
    const snapshot = await db.collection(JOB_REVIEW_COLLECTION).where("status", "==", "PENDING_APPROVAL").limit(50).get();
    return NextResponse.json({ jobs: snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) });
  } catch {
    return NextResponse.json({ error: "Review storage unavailable" }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  const auth = verifyAdminAuthorization(request);
  if (!auth.authorized) return unauthorizedResponse(auth);
  const body = await request.json().catch(() => null);
  if (typeof body?.id !== "string" || !/^[a-f0-9]{64}$/.test(body.id)) {
    return NextResponse.json({ error: "Invalid proposal ID" }, { status: 400 });
  }
  const db = getFirestoreAdminDb();
  if (!db) return NextResponse.json({ error: "Review storage unavailable" }, { status: 503 });
  const ref = db.collection(JOB_REVIEW_COLLECTION).doc(body.id);
  const job = await db.runTransaction(async tx => {
    const doc = await tx.get(ref);
    if (!doc.exists || doc.data()?.status !== "PENDING_APPROVAL") return null;
    tx.update(ref, { status: "APPROVING", approvedAt: new Date().toISOString() });
    return doc.data()?.job;
  });
  if (!job) return NextResponse.json({ error: "Proposal is no longer pending" }, { status: 409 });
  try {
    const result = await processAndAutoPublishJob(job, { adminApproved: true });
    await ref.update({ status: result.published ? "PUBLISHED" : "REVIEW_REQUIRED", result: JSON.parse(JSON.stringify(result)) });
    return NextResponse.json({ success: result.published, result });
  } catch {
    await ref.update({ status: "REVIEW_REQUIRED" }).catch(() => null);
    return NextResponse.json({ error: "Publication was not confirmed. Review delivery before retrying." }, { status: 502 });
  }
}
