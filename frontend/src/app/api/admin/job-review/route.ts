import { NextRequest, NextResponse } from "next/server";
import { verifyAdminAuthorization, unauthorizedResponse } from "@/lib/adminAuth";
import { getFirestoreAdminDb } from "@/lib/firebaseAdmin";
import { decideJobReview, JOB_REVIEW_COLLECTION } from "@/lib/jobReview";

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
  const decision = body.decision ?? "APPROVE";
  if (decision !== "APPROVE" && decision !== "REJECT") return NextResponse.json({ error: "Invalid decision" }, { status: 400 });
  try {
    const result = await decideJobReview(body.id, decision, "ADMIN_DASHBOARD");
    return NextResponse.json(result, { status: result.success ? 200 : 409 });
  } catch {
    return NextResponse.json({ error: "Publication was not confirmed. Review delivery before retrying." }, { status: 502 });
  }
}
