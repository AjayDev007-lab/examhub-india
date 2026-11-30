import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const backend = process.env.BACKEND_URL;
  if (!secret || !backend) return NextResponse.json({ error: "Alert dispatch is not configured" }, { status: 503 });
  if (request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const upstream = await fetch(`${backend.replace(/\/$/, "")}/api/internal/cron/job-alerts`, {
      method: "POST", headers: { Authorization: `Bearer ${secret}` }, cache: "no-store", signal: AbortSignal.timeout(55000),
    });
    const data = await upstream.json().catch(() => ({}));
    return NextResponse.json(data, { status: upstream.status });
  } catch {
    return NextResponse.json({ error: "Alert dispatcher is unavailable" }, { status: 502 });
  }
}
