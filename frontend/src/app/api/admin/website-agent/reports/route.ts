import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/backendProxy";
import { agentErrorResponse, callWebsiteAgent } from "@/lib/websiteAgent";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const unauthorized = await requireAdminSession(request);
  if (unauthorized) return unauthorized;
  const result = await callWebsiteAgent("/websites/reports");
  if (!result.ok) return agentErrorResponse(result);
  return NextResponse.json({ success: true, reports: result.data });
}
