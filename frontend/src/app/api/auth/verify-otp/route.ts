import { NextRequest, NextResponse } from "next/server";
import { verifySessionToken } from "@/lib/session";

const BACKEND_URL = process.env.BACKEND_URL;

export async function POST(request: NextRequest) {
  if (!BACKEND_URL) return NextResponse.json({ detail: "OTP authentication is not configured" }, { status: 503 });
  try {
    const body = await request.json();
    if (typeof body.mobile !== "string" || typeof body.otp !== "string") {
      return NextResponse.json({ detail: "Mobile and OTP are required" }, { status: 400 });
    }
    const upstream = await fetch(`${BACKEND_URL}/api/auth/verify-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) return NextResponse.json(data, { status: upstream.status });
    if (typeof data.access_token !== "string" || data.user_type !== "student") {
      return NextResponse.json({ detail: "Authentication service returned an invalid session" }, { status: 502 });
    }
    if (!await verifySessionToken(data.access_token, "student")) {
      return NextResponse.json({ detail: "Session signing configuration is invalid or the returned session is invalid." }, { status: 503 });
    }
    const { access_token: _accessToken, ...publicSession } = data;
    const response = NextResponse.json(publicSession);
    response.cookies.set("examhub_token", data.access_token, {
      httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 86400,
    });
    response.cookies.set("examhub_user_type", "student", {
      httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 86400,
    });
    return response;
  } catch {
    return NextResponse.json({ detail: "Authentication service is unavailable" }, { status: 503 });
  }
}
