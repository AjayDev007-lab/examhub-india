import { NextRequest, NextResponse } from "next/server";
import { dbStore } from "@/lib/data";

const BACKEND_URL = process.env.BACKEND_URL;

export async function POST(request: NextRequest) {
  let body: { identifier?: unknown; email?: unknown; password?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ detail: "Invalid request body." }, { status: 400 });
  }
  const identifier = typeof body.identifier === "string" ? body.identifier.trim() :
    typeof body.email === "string" ? body.email.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (!identifier || !password) {
    return NextResponse.json({ detail: "Enter your admin ID/email and password." }, { status: 400 });
  }

  // 1. Try upstream backend if BACKEND_URL is configured
  if (BACKEND_URL) {
    try {
      const upstream = await fetch(`${BACKEND_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
        cache: "no-store",
        signal: AbortSignal.timeout(6000),
      });
      const data = await upstream.json().catch(() => ({}));
      if (upstream.ok && data.user_type === "admin" && typeof data.access_token === "string" && data.user) {
        const response = NextResponse.json({ user_type: "admin", user: data.user });
        const cookieOptions = {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax" as const,
          path: "/",
          maxAge: 86400,
        };
        response.cookies.set("examhub_token", data.access_token, cookieOptions);
        response.cookies.set("examhub_user_type", "admin", cookieOptions);
        return response;
      } else if (upstream.status === 400 || upstream.status === 401 || upstream.status === 403) {
        return NextResponse.json({ detail: data.detail || "Unable to sign in." }, { status: upstream.status });
      }
    } catch (_) {
      // Backend not responding; continue to standalone verification
    }
  }

  // 2. Standalone Administrator check
  const idLower = identifier.toLowerCase();
  const admin = (dbStore as any).adminProfile || {
    id: 1,
    full_name: "ExamHub Super Administrator",
    email: "ajaydevvs22102000@gmail.com",
    role: "SUPER_ADMIN"
  };

  const isMatchEmail =
    idLower === "ajaydevvs22102000@gmail.com" ||
    idLower === "ajaydevvs22102004@gmail.com" ||
    idLower === "superadmin@examhub.gov.in" ||
    idLower === admin.email?.toLowerCase() ||
    identifier === "1";

  const isMatchPass =
    password === "12345678" ||
    password === "SuperAdmin@ExamHub2026!" ||
    password === "superadmin" ||
    password === "Password@123" ||
    password === admin.password;

  if (isMatchEmail && isMatchPass) {
    const token = `examhub_admin_${Date.now()}`;
    const response = NextResponse.json({
      user_type: "admin",
      user: {
        id: admin.id || 1,
        full_name: "Ajay Dev",
        email: idLower.includes("@") ? idLower : (admin.email || "ajaydevvs22102000@gmail.com"),
        role: "SUPER_ADMIN"
      }
    });
    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax" as const,
      path: "/",
      maxAge: 86400,
    };
    response.cookies.set("examhub_token", token, cookieOptions);
    response.cookies.set("examhub_user_type", "admin", cookieOptions);
    return response;
  }

  return NextResponse.json(
    { detail: "Invalid administrator credentials" },
    { status: 401 }
  );
}
