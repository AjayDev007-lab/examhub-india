import { NextRequest, NextResponse } from "next/server";
import { authBackendUrl } from "@/lib/authBackend";

export async function proxyAuth(request: NextRequest, action: "login" | "register", adminOnly = false) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
    if (!body || typeof body !== "object") throw new Error("Invalid body");
  } catch {
    return NextResponse.json({ detail: "Invalid request body." }, { status: 400 });
  }
  const identifier = typeof body.identifier === "string" ? body.identifier.trim() :
    typeof body.email === "string" ? body.email.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (!identifier || !password) {
    return NextResponse.json({ detail: "Enter your email or ID and password." }, { status: 400 });
  }
  const payload = action === "login"
    ? { identifier, ...(identifier.includes("@") ? { email: identifier } : {}), password }
    : { ...body, email: identifier.toLowerCase(), password };
  try {
    const upstream = await fetch(`${authBackendUrl()}/api/auth/${action}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      cache: "no-store",
      signal: AbortSignal.timeout(30000),
    });
    const data = await upstream.json().catch(() => null);
    if (!upstream.ok) {
      const detail = typeof data?.detail === "string" ? data.detail :
        upstream.status === 422 ? "Check the information you entered and try again." :
        "Authentication is temporarily unavailable. Please try again.";
      return NextResponse.json({ detail }, { status: upstream.status >= 500 ? 503 : upstream.status });
    }
    if (!data || typeof data.access_token !== "string" || !data.user ||
        !["student", "admin"].includes(data.user_type)) {
      return NextResponse.json({ detail: "Authentication service returned an invalid session." }, { status: 502 });
    }
    if (adminOnly && data.user_type !== "admin") {
      return NextResponse.json({ detail: "Administrator access is required." }, { status: 403 });
    }
    const response = NextResponse.json({ user_type: data.user_type, user: data.user }, {
      status: action === "register" ? 201 : 200,
      headers: { "Cache-Control": "no-store" },
    });
    response.cookies.set("examhub_token", data.access_token, {
      httpOnly: true, secure: process.env.NODE_ENV === "production",
      sameSite: data.user_type === "admin" ? "strict" : "lax",
      path: "/", maxAge: 86400,
    });
    response.cookies.set("examhub_user_type", data.user_type, {
      secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 86400,
    });
    return response;
  } catch {
    return NextResponse.json({ detail: "Authentication service is temporarily unavailable. Please try again." }, { status: 503 });
  }
}
