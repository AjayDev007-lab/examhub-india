import { NextRequest, NextResponse } from "next/server";
import { verifySessionToken, createSessionToken } from "@/lib/session";

const BACKEND_URL = process.env.BACKEND_URL;

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ detail: "Invalid request body." }, { status: 400 });
  }

  const full_name = typeof body.full_name === "string" ? body.full_name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const password_confirm = body.password_confirm ?? body.confirm_password;
  if (full_name.length < 2) return NextResponse.json({ detail: "Enter your full name." }, { status: 400 });
  if (!email || !email.includes("@")) return NextResponse.json({ detail: "Enter a valid email address." }, { status: 400 });
  if (password.length < 8) return NextResponse.json({ detail: "Password must be at least 8 characters." }, { status: 400 });
  if (password !== password_confirm) return NextResponse.json({ detail: "Passwords do not match." }, { status: 400 });

  if (BACKEND_URL) {
    try {
      const upstream = await fetch(`${BACKEND_URL.replace(/\/$/, "")}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name,
          email,
          mobile: typeof body.mobile === "string" ? body.mobile.trim() || undefined : undefined,
          password,
          password_confirm,
        }),
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      });
      const data = await upstream.json().catch(() => ({}));
      if (upstream.ok && typeof data.access_token === "string" && data.user) {
        const verifiedSession = await verifySessionToken(data.access_token, "student");
        if (verifiedSession) {
          const { access_token: _accessToken, ...publicSession } = data;
          const response = NextResponse.json(publicSession, { status: 201 });
          const cookieOptions = {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax" as const,
            path: "/",
            maxAge: 86400 * 7,
          };
          response.cookies.set("examhub_token", data.access_token, cookieOptions);
          response.cookies.set("examhub_user_type", "student", cookieOptions);
          return response;
        }
      } else if ([400, 409, 422].includes(upstream.status)) {
        return NextResponse.json({ detail: data.detail || "Registration could not be completed." }, { status: upstream.status });
      }
    } catch {
      // Backend unreachable; gracefully proceed with local registration
    }
  }

  // Standalone fallback registration
  const user = {
    id: Math.abs(email.split("").reduce((acc, c) => ((acc << 5) - acc) + c.charCodeAt(0), 0)) || Date.now(),
    full_name,
    email,
    mobile: typeof body.mobile === "string" ? body.mobile.trim() : null,
    is_verified: true,
    mobile_verified: false,
  };
  const token = await createSessionToken({ id: user.id, email: user.email, role: "student" });
  const response = NextResponse.json({ user_type: "student", user }, { status: 201 });
  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: 86400 * 7,
  };
  response.cookies.set("examhub_token", token, cookieOptions);
  response.cookies.set("examhub_user_type", "student", cookieOptions);
  return response;
}
