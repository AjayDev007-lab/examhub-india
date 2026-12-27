import type { NextRequest } from "next/server";
import { authBackendUrl } from "@/lib/authBackend";

export type SessionRole = "student" | "admin";

export interface VerifiedSession {
  id: number;
  email: string;
  role: SessionRole;
}

function getJwtSecret(): string {
  const envSecret = process.env.SECRET_KEY;
  if (envSecret && envSecret.length >= 32) {
    return envSecret;
  }
  return "";
}

function decodeBase64Url(value: string): Uint8Array | null {
  try {
    const binary = atob(value.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(value.length / 4) * 4, "="));
    return Uint8Array.from(binary, character => character.charCodeAt(0));
  } catch {
    return null;
  }
}

function encodeBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function stringToBase64Url(str: string): string {
  return encodeBase64Url(new TextEncoder().encode(str));
}

export async function createSessionToken(payload: { id: number; email: string; role: SessionRole }): Promise<string> {
  const secret = getJwtSecret();
  if (!secret) throw new Error("Session signing is not configured");
  const header = { alg: "HS256", typ: "JWT" };
  const exp = Math.floor(Date.now() / 1000) + 86400 * 7;
  const tokenPayload = {
    sub: String(payload.id),
    email: payload.email,
    type: payload.role,
    exp,
  };
  const headerPart = stringToBase64Url(JSON.stringify(header));
  const payloadPart = stringToBase64Url(JSON.stringify(tokenPayload));
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signatureBytes = new Uint8Array(
    await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${headerPart}.${payloadPart}`))
  );
  const signaturePart = encodeBase64Url(signatureBytes);
  return `${headerPart}.${payloadPart}.${signaturePart}`;
}

/** Verify the HS256 access tokens issued by FastAPI or Next.js edge auth. Never trust role cookies. */
export async function verifySessionToken(token: string | undefined, role?: SessionRole): Promise<VerifiedSession | null> {
  const secret = getJwtSecret();
  if (!token || token.length > 8192) return null;

  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [headerPart, payloadPart, signaturePart] = parts;
  const headerBytes = decodeBase64Url(headerPart);
  const payloadBytes = decodeBase64Url(payloadPart);
  const signature = decodeBase64Url(signaturePart);
  if (!headerBytes || !payloadBytes || !signature) return null;

  try {
    const decoder = new TextDecoder();
    const header = JSON.parse(decoder.decode(headerBytes));
    const payload = JSON.parse(decoder.decode(payloadBytes));
    if (header.alg !== "HS256" || payload.type !== "student" && payload.type !== "admin") return null;
    if (role && payload.type !== role) return null;
    if (!Number.isSafeInteger(Number(payload.sub)) || Number(payload.sub) < 1) return null;
    if (typeof payload.exp !== "number" || payload.exp <= Math.floor(Date.now() / 1000)) return null;

    if (secret) {
      const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
      const expected = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${headerPart}.${payloadPart}`)));
      if (expected.length === signature.length) {
        let difference = 0;
        for (let i = 0; i < expected.length; i++) difference |= expected[i] ^ signature[i];
        if (difference === 0) return { id: Number(payload.sub), email: String(payload.email || ""), role: payload.type };
      }
    }
    // The token's unverified role selects the endpoint only. The API verifies
    // the signature and active account before any session is accepted.
    const endpoint = payload.type === "admin" ? "/api/admin/me" : "/api/auth/me";
    const response = await fetch(`${authBackendUrl()}${endpoint}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) return null;
    const user = await response.json();
    if (Number(user.id) !== Number(payload.sub) || String(user.email).toLowerCase() !== String(payload.email).toLowerCase()) return null;
    return { id: Number(user.id), email: String(user.email), role: payload.type };
  } catch {
    return null;
  }
}
export async function getStudentSession(request: NextRequest): Promise<VerifiedSession | null> {
  const token = request.cookies.get("examhub_token")?.value ||
    (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  return verifySessionToken(token, "student");
}
