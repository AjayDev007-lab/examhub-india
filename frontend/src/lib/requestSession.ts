import { NextRequest } from "next/server";
import { verifySessionToken } from "@/lib/session";
import type { VerifiedSession } from "@/lib/session";

/** Resolve identity only from a valid signed session cookie or bearer token. */
export async function getRequestSession(request: NextRequest): Promise<VerifiedSession | null> {
  const token = request.cookies.get("examhub_token")?.value ||
    (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  return verifySessionToken(token);
}

export function canAccessStudentRecord(session: VerifiedSession, ownerId: number): boolean {
  return session.role === "admin" || session.id === ownerId;
}
