import { NextRequest, NextResponse } from "next/server";
import { getRequestSession } from "@/lib/requestSession";
import { proxyBackendRequest } from "@/lib/backendProxy";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const session = await getRequestSession(request);
  if (!session || session.role !== "student") {
    return NextResponse.json({ error: "Student sign-in is required to save jobs." }, { status: session ? 403 : 401 });
  }
  const { slug } = await params;
  return proxyBackendRequest(request, `/api/jobs/${encodeURIComponent(slug)}/save`, "student");
}
