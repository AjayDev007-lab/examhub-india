import { NextResponse } from "next/server";
import { getBackendUrl } from "@/lib/backendUrl";

export async function GET() {
  const backendUrl = getBackendUrl();
  try {
    const res = await fetch(`${backendUrl}/api/status`, {
      cache: "no-store",
      signal: AbortSignal.timeout(30000),
    });
    if (res.ok) {
      const data = await res.json();
      return NextResponse.json(data, { headers: { "Cache-Control": "no-store" } });
    }
    return NextResponse.json({ detail: "Status service is unavailable" }, { status: res.status });
  } catch {
    return NextResponse.json({ detail: "Status service is unavailable" }, { status: 503 });
  }
}
