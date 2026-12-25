import { NextRequest, NextResponse } from "next/server";
import { getBackendUrl } from "@/lib/backendUrl";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const backendUrl = getBackendUrl();

  try {
    const response = await fetch(`${backendUrl}/api/admin/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(await request.json()),
      cache: "no-store",
      signal: AbortSignal.timeout(30000),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) return NextResponse.json(data, { status: response.status });
    if (data.user_type !== "admin" || !data.access_token) {
      return NextResponse.json({ detail: "Administrator credentials required" }, { status: 403 });
    }

    const result = NextResponse.json({ user_type: "admin", user: data.user });
    result.cookies.set("examhub_token", data.access_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 60 * 8,
    });
    return result;
  } catch {
    return NextResponse.json({ detail: "Authentication service is unavailable" }, { status: 503 });
  }
}
