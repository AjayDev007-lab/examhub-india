import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const backend = process.env.BACKEND_URL;
  if (!backend) return NextResponse.json({ error: "Report submission is temporarily unavailable." }, { status: 503 });
  try {
    const response = await fetch(`${backend}/api/directory/reports`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: await request.text(),
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    return NextResponse.json(await response.json().catch(() => ({})), { status: response.status });
  } catch {
    return NextResponse.json({ error: "Report submission is temporarily unavailable." }, { status: 503 });
  }
}
