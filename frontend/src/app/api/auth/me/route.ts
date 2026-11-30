import { NextRequest, NextResponse } from "next/server";
import { getRequestSession } from "@/lib/requestSession";

export async function GET(request: NextRequest) {
  const session = await getRequestSession(request);
  if (!session) return NextResponse.json({ detail: "Authentication required." }, { status: 401 });

  const backendUrl = process.env.BACKEND_URL;
  if (backendUrl) {
    try {
      const endpoint = session.role === "admin" ? "/api/admin/me" : "/api/auth/me";
      const upstream = await fetch(`${backendUrl}${endpoint}`, {
        headers: { Authorization: `Bearer ${request.cookies.get("examhub_token")?.value || (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "")}` },
        cache: "no-store",
        signal: AbortSignal.timeout(6000),
      });
      if (upstream.ok) {
        const data = await upstream.json().catch(() => ({}));
        return NextResponse.json(data, { status: upstream.status, headers: { "Cache-Control": "no-store" } });
      }
    } catch {
      // Backend unreachable; gracefully fall back to verified session data
    }
  }

  // Graceful fallback from cryptographically verified session
  const nameFromEmail = session.email.split("@")[0].replace(/[._-]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  return NextResponse.json({
    id: session.id,
    email: session.email,
    full_name: session.email === "ajaydevvs22102000@gmail.com" ? "Ajay Dev" : nameFromEmail || (session.role === "admin" ? "Administrator" : "Student"),
    role: session.role === "admin" ? "SUPER_ADMIN" : "STUDENT",
    user_type: session.role,
    is_verified: true,
    status: "ACTIVE"
  }, { headers: { "Cache-Control": "no-store" } });
}
