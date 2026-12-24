import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/backendProxy";
import { agentErrorResponse, callWebsiteAgent } from "@/lib/websiteAgent";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const unauthorized = await requireAdminSession(request);
  if (unauthorized) return unauthorized;
  const [health, model] = await Promise.all([
    callWebsiteAgent("/health"),
    callWebsiteAgent("/model/status"),
  ]);
  if (!health.ok) return agentErrorResponse(health);
  return NextResponse.json({ success: true, connected: true, health: health.data, model: model.ok ? model.data : null,
    modelError: model.ok ? null : model.error });
}
