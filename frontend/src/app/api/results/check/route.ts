import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const backend = process.env.BACKEND_URL;
  if (!backend) return NextResponse.json({ detail: "Result lookup service is not configured." }, { status: 503 });
  try {
    const upstream = await fetch(`${backend.replace(/\/$/, "")}/api/results/check`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(await request.json()), cache: "no-store", signal: AbortSignal.timeout(20000),
    });
    return NextResponse.json(await upstream.json().catch(() => ({})), { status: upstream.status });
  } catch {
    return NextResponse.json({ detail: "Result lookup service is unavailable." }, { status: 502 });
  }
}
