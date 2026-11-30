import { NextRequest, NextResponse } from "next/server";
import { getRequestSession } from "@/lib/requestSession";
import { proxyBackendRequest } from "@/lib/backendProxy";

export async function GET(request: NextRequest) {
  const session = await getRequestSession(request);
  if (!session || session.role !== "student") {
    return NextResponse.json({ error: "Student sign-in is required." }, { status: session ? 403 : 401 });
  }
  return proxyBackendRequest(request, "/api/jobs/student/applied", "student");
}
