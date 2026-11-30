import { NextRequest, NextResponse } from "next/server";
import { getRequestSession } from "@/lib/requestSession";
import { proxyBackendRequest } from "@/lib/backendProxy";

async function proxySchoolProfile(request: NextRequest) {
  const session = await getRequestSession(request);
  if (!session || session.role !== "student") {
    return NextResponse.json({ detail: "Student authentication required." }, { status: session ? 403 : 401 });
  }
  return proxyBackendRequest(request, "/api/student/school-profile", "student");
}

export async function GET(request: NextRequest) {
  return proxySchoolProfile(request);
}

export async function PUT(request: NextRequest) {
  return proxySchoolProfile(request);
}
