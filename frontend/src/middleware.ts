import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifySessionToken } from "@/lib/session";

// In-memory / edge status check helper
let cachedMode = "ONLINE";
let lastCheck = 0;

async function getOperatingMode(req: NextRequest): Promise<{ mode: string; message?: string; estimated_return?: string }> {
  const now = Date.now();
  // Cache for 5 seconds to minimize latency
  if (now - lastCheck < 5000 && cachedMode) {
    return { mode: cachedMode };
  }

  try {
    const origin = req.nextUrl.origin;
    const res = await fetch(`${origin}/api/status`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      cachedMode = data.mode || "ONLINE";
      lastCheck = now;
      return {
        mode: cachedMode,
        message: data.maintenance_message,
        estimated_return: data.estimated_return_time
      };
    }
  } catch (_) {}

  return { mode: cachedMode };
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. Always allow Next.js internals, static assets, and images
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/static") ||
    pathname === "/favicon.ico"
  ) {
    return NextResponse.next();
  }

  const token = request.cookies.get("examhub_token")?.value ||
    (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const adminSession = await verifySessionToken(token, "admin");

  // 2. Administrative routes protection & RBAC
  if (pathname.startsWith("/admin") || pathname.startsWith("/api/admin")) {
    // The legacy admin login endpoint remains public only to authenticate.
    if (pathname === "/api/admin/login") {
      return NextResponse.next();
    }

    // For API endpoints under /api/admin/*
    if (pathname.startsWith("/api/admin")) {
      if (!adminSession) {
        return NextResponse.json(
          { detail: "Unauthorized: Administrator authentication required." },
          { status: token ? 403 : 401 }
        );
      }
      return NextResponse.next();
    }

    // For UI pages under /admin/*
    if (pathname.startsWith("/admin")) {
      if (!adminSession) {
        return NextResponse.redirect(new URL("/auth/login", request.url));
      }
      return NextResponse.next();
    }
  }

  if (pathname.startsWith("/institution") && pathname !== "/institution/login" && !adminSession) {
    return NextResponse.redirect(new URL("/institution/login", request.url));
  }

  // Student APIs accept a signed student session, or a signed admin session
  // for existing administrative views. Each route scopes student data by ID.
  if (pathname.startsWith("/api/student")) {
    const studentSession = await verifySessionToken(token, "student");
    if (!studentSession && !adminSession) {
      return NextResponse.json(
        { detail: "A valid student or administrator session is required." },
        { status: token ? 403 : 401 }
      );
    }
  }

  // 3. Student routes protection (Requirement 12)
  if (pathname.startsWith("/dashboard") || pathname.startsWith("/student")) {
    const token = request.cookies.get("examhub_token")?.value;
    if (!await verifySessionToken(token, "student")) {
      return NextResponse.redirect(new URL("/auth/login", request.url));
    }
  }

  // Allow status and maintenance pages
  if (
    pathname.startsWith("/api/status") ||
    pathname === "/maintenance" ||
    pathname === "/offline"
  ) {
    return NextResponse.next();
  }

  // Signed admin sessions can reach the site during maintenance.
  if (adminSession) return NextResponse.next();

  // 4. Check Current Operating Mode
  const modeCookie = request.cookies.get("examhub_site_mode")?.value;
  let activeMode = modeCookie;
  let activeMessage: string | undefined = undefined;
  let activeEstimated: string | undefined = undefined;

  if (!activeMode) {
    const statusData = await getOperatingMode(request);
    activeMode = statusData.mode;
    activeMessage = statusData.message;
    activeEstimated = statusData.estimated_return;
  }

  if (activeMode === "MAINTENANCE") {
    // Return 503 for API requests
    if (pathname.startsWith("/api/")) {
      return NextResponse.json(
        {
          error: "Service Unavailable",
          mode: "MAINTENANCE",
          message: activeMessage || "Exam Signal IN is currently undergoing scheduled platform upgrades.",
          estimated_return_time: activeEstimated || "Shortly"
        },
        {
          status: 503,
          headers: { "Retry-After": "300" }
        }
      );
    }
    // Rewrite browser page to /maintenance
    return NextResponse.rewrite(new URL("/maintenance", request.url));
  }

  if (activeMode === "OFFLINE") {
    // Return 503 for API requests
    if (pathname.startsWith("/api/")) {
      return NextResponse.json(
        {
          error: "Service Temporarily Unavailable",
          mode: "OFFLINE",
          message: "Exam Signal IN is currently offline for critical administrative maintenance."
        },
        {
          status: 503,
          headers: { "Retry-After": "600" }
        }
      );
    }
    // Rewrite browser page to /offline
    return NextResponse.rewrite(new URL("/offline", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
