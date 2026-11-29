import { NextRequest, NextResponse } from "next/server";
import { proxyBackendRequest } from "@/lib/backendProxy";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const backend = process.env.BACKEND_URL;
  if (!backend) return NextResponse.json({ detail: "Job information is temporarily unavailable" }, { status: 503 });
  try {
    const response = await fetch(`${backend}/api/jobs/${encodeURIComponent(slug)}`, { cache: "no-store", signal: AbortSignal.timeout(10000) });
    return NextResponse.json(await response.json().catch(() => ({})), { status: response.status });
  } catch {
    return NextResponse.json({ detail: "Job information is temporarily unavailable" }, { status: 503 });
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return proxyBackendRequest(request, `/api/jobs/${encodeURIComponent(slug)}`, "admin");
}
