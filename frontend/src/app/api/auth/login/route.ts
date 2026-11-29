import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL = process.env.BACKEND_URL;

export async function POST(request: NextRequest) {
  if (!BACKEND_URL) {
    return NextResponse.json({ detail: "Authentication service is not configured" }, { status: 503 });
  }

  try {
    const body = await request.json();
    if (typeof body.email !== "string" || typeof body.password !== "string" || !body.email.trim() || !body.password) {
      return NextResponse.json({ detail: "Please enter both email and password." }, { status: 400 });
    }

    const upstream = await fetch(`${BACKEND_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: body.email.trim().toLowerCase(), password: body.password }),
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      const status = upstream.status === 404 ? 401 : upstream.status;
      return NextResponse.json({ detail: data.detail || "Invalid email or password" }, { status });
    }
    if (typeof data.access_token !== "string" || !["student", "admin"].includes(data.user_type)) {
      return NextResponse.json({ detail: "Authentication service returned an invalid session" }, { status: 502 });
    }

    const { access_token: _accessToken, ...publicSession } = data;
    const response = NextResponse.json(publicSession);
    response.cookies.set("examhub_token", data.access_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 86400,
    });
    response.cookies.set("examhub_user_type", data.user_type, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 86400,
    });
    return response;
  } catch {
    return NextResponse.json({ detail: "Authentication service is unavailable" }, { status: 503 });
  }
}
