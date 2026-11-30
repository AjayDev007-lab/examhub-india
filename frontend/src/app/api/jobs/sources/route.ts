import { NextResponse } from "next/server";

export async function GET() {
  const backend = process.env.BACKEND_URL;
  if (!backend) return NextResponse.json({ detail: "Job source database is not configured" }, { status: 503 });
  try {
    const upstream = await fetch(`${backend.replace(/\/$/, "")}/api/jobs/sources/directory`, { cache: "no-store" });
    return NextResponse.json(await upstream.json().catch(() => ({})), { status: upstream.status });
  } catch {
    return NextResponse.json({ detail: "Job source database is unavailable" }, { status: 502 });
  }
}
