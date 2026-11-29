import { NextResponse, NextRequest } from "next/server";

export async function GET(req: NextRequest) {
  const backendUrl = process.env.BACKEND_URL;
  if (!backendUrl) return NextResponse.json({ error: "Live notices are temporarily unavailable." }, { status: 503 });
  try {
    const res = await fetch(`${backendUrl}/api/updates${req.nextUrl.search}`, { cache: "no-store" });
    const body = await res.json().catch(() => ({}));
    return NextResponse.json(body, { status: res.status });
  } catch {
    return NextResponse.json({ error: "Live notices are temporarily unavailable." }, { status: 503 });
  }
}
