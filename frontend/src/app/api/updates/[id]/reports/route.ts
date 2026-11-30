import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const backend = process.env.BACKEND_URL;
  if (!backend) return NextResponse.json({ detail: "Report service is temporarily unavailable." }, { status: 503 });

  const { id } = await params;
  if (!/^\d+$/.test(id)) return NextResponse.json({ detail: "Invalid update ID." }, { status: 400 });

  try {
    const body = await request.json();
    const token = request.cookies.get("examhub_token")?.value;
    const response = await fetch(`${backend}/api/updates/${encodeURIComponent(id)}/reports`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    const data = await response.json().catch(() => ({ detail: "The report could not be processed." }));
    return NextResponse.json(data, { status: response.status, headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ detail: "Report service is temporarily unavailable." }, { status: 503 });
  }
}
