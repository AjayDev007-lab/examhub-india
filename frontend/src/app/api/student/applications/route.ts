import { NextRequest, NextResponse } from "next/server";
import { getRequestSession } from "@/lib/requestSession";
import { proxyBackendRequest } from "@/lib/backendProxy";

export async function GET(request: NextRequest) {
  const session = await getRequestSession(request);
  if (!session) return NextResponse.json({ detail: "Authentication required." }, { status: 401 });
  const path = session.role === "admin" ? "/api/admin/student-applications" : "/api/student/applications";
  return proxyBackendRequest(request, path, session.role);
}

export async function POST(request: NextRequest) {
  const session = await getRequestSession(request);
  if (!session || session.role !== "student") {
    return NextResponse.json({ detail: "Student authentication required." }, { status: session ? 403 : 401 });
  }
  return proxyBackendRequest(request, "/api/student/applications", "student");
}
