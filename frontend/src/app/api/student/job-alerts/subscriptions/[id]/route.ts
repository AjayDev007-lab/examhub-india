import { NextRequest, NextResponse } from "next/server";
import { dbStore } from "@/lib/data";
import { getRequestSession } from "@/lib/requestSession";
import { proxyBackendRequest } from "@/lib/backendProxy";

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getRequestSession(request);
  if (!session) return NextResponse.json({ detail: "Authentication required." }, { status: 401 });
  if (session.role === "student") {
    const { id } = await params;
    return proxyBackendRequest(request, `/api/student/job-alerts/subscriptions/${encodeURIComponent(id)}`, "student");
  }
  try {
    const { id } = await params;
    const subId = parseInt(id);

    const sub = dbStore.jobAlertSubscriptions.find((s: any) => s.id === subId);
    if (!sub || (session.role !== "admin" && sub.userId !== session.id)) {
      return NextResponse.json({ error: "Subscription not found" }, { status: 404 });
    }
    dbStore.jobAlertSubscriptions = dbStore.jobAlertSubscriptions.filter((s: any) => s.id !== subId);
    return NextResponse.json({ success: true, message: "Subscription cancelled" });
  } catch (error) {
    return NextResponse.json({ error: "Failed to cancel subscription" }, { status: 500 });
  }
}
