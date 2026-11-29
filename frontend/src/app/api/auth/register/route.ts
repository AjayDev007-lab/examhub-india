import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL = process.env.BACKEND_URL;

export async function POST(request: NextRequest) {
  if (!BACKEND_URL) return NextResponse.json({ detail: "Registration service is not configured" }, { status: 503 });
  try {
    const body = await request.json();
    const full_name = typeof body.full_name === "string" ? body.full_name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const password_confirm = body.password_confirm ?? body.confirm_password;
    if (!full_name) return NextResponse.json({ detail: "Please enter your full name." }, { status: 400 });
    if (!email || !email.includes("@")) return NextResponse.json({ detail: "Please enter a valid email address." }, { status: 400 });
    if (password.length < 8) return NextResponse.json({ detail: "Password must be at least 8 characters long." }, { status: 400 });
    if (password !== password_confirm) return NextResponse.json({ detail: "Passwords do not match." }, { status: 400 });

    const upstream = await fetch(`${BACKEND_URL}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ full_name, email, mobile: body.mobile, password, password_confirm }),
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) return NextResponse.json(data, { status: upstream.status });
    if (typeof data.access_token !== "string" || data.user_type !== "student") {
      return NextResponse.json({ detail: "Registration service returned an invalid session" }, { status: 502 });
    }
    const { access_token: _accessToken, ...publicSession } = data;
    const response = NextResponse.json(publicSession, { status: 201 });
    response.cookies.set("examhub_token", data.access_token, {
      httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 86400,
    });
    response.cookies.set("examhub_user_type", "student", {
      httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 86400,
    });
    return response;
  } catch {
    return NextResponse.json({ detail: "Registration service is unavailable" }, { status: 503 });
  }
}
