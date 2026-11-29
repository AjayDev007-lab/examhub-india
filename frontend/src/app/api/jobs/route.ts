import { NextRequest, NextResponse } from "next/server";
import { proxyBackendRequest } from "@/lib/backendProxy";

const BACKEND_URL = process.env.BACKEND_URL;

export async function GET(request: NextRequest) {
  if (!BACKEND_URL) {
    return NextResponse.json({ detail: "Job information is temporarily unavailable" }, { status: 503 });
  }
  try {
    const params = new URLSearchParams(request.nextUrl.searchParams);
    const closingSoon = params.get("closing_soon");
    if (closingSoon) {
      params.delete("closing_soon");
      params.set("closing_soon_days", closingSoon === "true" ? "3" : closingSoon);
    }
    const query = params.toString();
    const suffix = query ? `?${query}` : "";
    const upstream = await fetch(`${BACKEND_URL}/api/jobs${suffix}`, { cache: "no-store", signal: AbortSignal.timeout(10000) });
    const data = await upstream.json().catch(() => ({}));
    return NextResponse.json(data, { status: upstream.status });
  } catch {
    return NextResponse.json({ detail: "Job information is temporarily unavailable" }, { status: 503 });
  }
}

export function POST(request: NextRequest) {
  return proxyBackendRequest(request, "/api/jobs", "admin");
}
