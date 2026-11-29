import { NextResponse } from "next/server";

export async function GET() {
  const backend = process.env.BACKEND_URL;
  if (!backend) return NextResponse.json({ error: "Status service is unavailable." }, { status: 503 });
  try {
    const response = await fetch(`${backend}/api/status`, { cache: "no-store", signal: AbortSignal.timeout(5000) });
    const body = await response.json().catch(() => ({}));
    return NextResponse.json(body, { status: response.status, headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Status service is unavailable." }, { status: 503 });
  }
}
