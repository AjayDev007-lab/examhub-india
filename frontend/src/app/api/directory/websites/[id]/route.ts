import { NextRequest, NextResponse } from "next/server";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const backend = process.env.BACKEND_URL;
  if (!backend) return NextResponse.json({ error: "Directory is temporarily unavailable." }, { status: 503 });
  try {
    const response = await fetch(`${backend}/api/directory/websites/${encodeURIComponent(id)}`, { cache: "no-store", signal: AbortSignal.timeout(10000) });
    return NextResponse.json(await response.json().catch(() => ({})), { status: response.status, headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Directory is temporarily unavailable." }, { status: 503 });
  }
}
