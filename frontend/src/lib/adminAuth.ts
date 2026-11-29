import { NextRequest, NextResponse } from "next/server";
import { verifySessionToken } from "@/lib/session";

export interface AdminAuthResult {
  authorized: boolean;
  status: number;
  adminUser?: { id: number; email: string; fullName: string; role: "ADMIN" };
  error?: string;
}

/** Verify the signed backend session. Role cookies and client supplied tokens are never trusted. */
export async function verifyAdminAuthorization(req: NextRequest): Promise<AdminAuthResult> {
  const token = req.cookies.get("examhub_token")?.value ||
    (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const session = await verifySessionToken(token, "admin");
  if (!session) {
    return { authorized: false, status: token ? 403 : 401, error: "A valid administrator session is required." };
  }

  if (req.method !== "GET" && req.method !== "HEAD") {
    const origin = req.headers.get("origin");
    if (origin && origin !== req.nextUrl.origin) {
      return { authorized: false, status: 403, error: "Untrusted request origin." };
    }
  }

  return {
    authorized: true,
    status: 200,
    adminUser: { id: session.id, email: session.email, fullName: session.email, role: "ADMIN" },
  };
}

export function unauthorizedResponse(authResult: AdminAuthResult): NextResponse {
  return NextResponse.json(
    { success: false, error: authResult.error || "Unauthorized administrative action.", statusCode: authResult.status },
    { status: authResult.status },
  );
}

export function sanitizeAdminPayload(body: any): { valid: boolean; action: string; error?: string } {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { valid: false, action: "", error: "Request payload must be a valid JSON object." };
  }
  if (Object.prototype.hasOwnProperty.call(body, "__proto__") || Object.prototype.hasOwnProperty.call(body, "constructor")) {
    return { valid: false, action: "", error: "Malicious payload detected." };
  }
  const action = String(body.action || "").trim().toUpperCase();
  return action ? { valid: true, action } : { valid: false, action: "", error: "Missing required action." };
}
