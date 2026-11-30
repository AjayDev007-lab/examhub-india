import { NextRequest, NextResponse } from "next/server";
import { proxyBackendRequest } from "@/lib/backendProxy";

export async function GET(request: NextRequest) {
  const backend = process.env.BACKEND_URL;
  if (!backend) return NextResponse.json({ detail: "Database API is not configured" }, { status: 503 });
  try {
    const upstream = await fetch(`${backend.replace(/\/$/, "")}/api/exams${request.nextUrl.search}`, { cache: "no-store" });
    const body = await upstream.json().catch(() => ({}));
    return NextResponse.json(body, { status: upstream.status });
  } catch {
    return NextResponse.json({ detail: "Exam database is unavailable" }, { status: 502 });
  }
}

export function POST(request: NextRequest) {
  return proxyBackendRequest(request, "/api/admin/exams", "admin");
}
