import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL = process.env.BACKEND_URL;

export async function POST(request: NextRequest) {
  if (!BACKEND_URL) return NextResponse.json({ detail: "Account recovery is not configured" }, { status: 503 });
  try {
    const body = await request.json();
    const upstream = await fetch(`${BACKEND_URL}/api/auth/reset-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token: typeof body.token === "string" ? body.token : body.recovery_token,
        new_password: body.new_password,
        confirm_password: body.confirm_password,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    const data = await upstream.json().catch(() => ({}));
    return NextResponse.json(data, { status: upstream.status });
  } catch {
    return NextResponse.json({ detail: "Account recovery service is unavailable" }, { status: 503 });
  }
}
