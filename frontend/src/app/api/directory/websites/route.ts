import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const backend = process.env.BACKEND_URL;
  if (!backend) return NextResponse.json({ error: "Directory is temporarily unavailable." }, { status: 503 });
  try {
    const response = await fetch(`${backend}/api/directory/websites${request.nextUrl.search}`, { cache: "no-store", signal: AbortSignal.timeout(10000) });
    const body = await response.json().catch(() => ({}));
    return NextResponse.json(body, { status: response.status, headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Directory is temporarily unavailable." }, { status: 503 });
  }
}
