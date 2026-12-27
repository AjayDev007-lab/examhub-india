import { NextRequest, NextResponse } from "next/server";
import { verifyAdminAuthorization, unauthorizedResponse } from "@/lib/adminAuth";
import { latestPlatformReport, runPlatformGuardian } from "@/lib/platformGuardian";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(request: NextRequest) {
  const auth = verifyAdminAuthorization(request);
  if (!auth.authorized) return unauthorizedResponse(auth);
  try { return NextResponse.json({ report: await latestPlatformReport() }, { headers: { "Cache-Control": "no-store" } }); }
  catch { return NextResponse.json({ error: "Guardian history unavailable" }, { status: 503 }); }
}

export async function POST(request: NextRequest) {
  const auth = verifyAdminAuthorization(request);
  if (!auth.authorized) return unauthorizedResponse(auth);
  try { return NextResponse.json({ report: await runPlatformGuardian() }); }
  catch { return NextResponse.json({ error: "Guardian check could not be saved" }, { status: 503 }); }
}
