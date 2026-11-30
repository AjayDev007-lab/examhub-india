import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const backend = process.env.BACKEND_URL;
  if (!backend) return NextResponse.json({ detail: "Exam database is not configured" }, { status: 503 });
  try {
    const upstream = await fetch(`${backend.replace(/\/$/, "")}/api/exams${request.nextUrl.search}`, { cache: "no-store" });
    return NextResponse.json(await upstream.json().catch(() => ({})), { status: upstream.status });
  } catch {
    return NextResponse.json({ detail: "Exam database is unavailable" }, { status: 502 });
  }
}
